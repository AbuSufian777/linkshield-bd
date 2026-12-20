package com.abusufian.linkshield;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.job.JobInfo;
import android.app.job.JobScheduler;
import android.content.ComponentName;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.os.Build;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Checks the live manifest for a newer CatLink Guard version and posts ONE
 * system notification per new version. Runs on app open and, through
 * JobScheduler, about every 6 hours even while the app is closed.
 * Only the public version number is fetched — nothing about the user.
 */
public class UpdateChecker {
    private static final String MANIFEST =
        "https://abusufian777.github.io/linkshield-bd/manifest.webmanifest";
    private static final String CHANNEL = "linkshield_updates";
    private static final int JOB_ID = 2107;
    private static final int NOTIFICATION_ID = 2108;

    public static void createChannel(Context context) {
        if (Build.VERSION.SDK_INT < 26) return;
        NotificationManager manager =
            (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (manager == null || manager.getNotificationChannel(CHANNEL) != null) return;
        NotificationChannel channel = new NotificationChannel(
            CHANNEL, "LinkShield updates", NotificationManager.IMPORTANCE_DEFAULT);
        channel.setDescription("Notifies when a new CatLink Guard version is available");
        manager.createNotificationChannel(channel);
    }

    public static void schedule(Context context) {
        createChannel(context);
        JobScheduler scheduler =
            (JobScheduler) context.getSystemService(Context.JOB_SCHEDULER_SERVICE);
        if (scheduler == null) return;
        JobInfo job = new JobInfo.Builder(
                JOB_ID, new ComponentName(context, UpdateJobService.class))
            .setPeriodic(6 * 60 * 60 * 1000L)
            .setPersisted(true)
            .setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY)
            .setBackoffCriteria(30 * 60 * 1000L, JobInfo.BACKOFF_POLICY_EXPONENTIAL)
            .build();
        scheduler.schedule(job);
    }

    public static void checkAsync(final Context context, final Runnable done) {
        final Context app = context.getApplicationContext();
        new Thread(() -> {
            try { check(app); } catch (Exception ignored) { /* offline: try next time */ }
            if (done != null) done.run();
        }).start();
    }

    private static void check(Context context) throws Exception {
        HttpURLConnection connection = (HttpURLConnection) new URL(
            MANIFEST + "?t=" + System.currentTimeMillis()).openConnection();
        connection.setConnectTimeout(8000);
        connection.setReadTimeout(8000);
        StringBuilder body = new StringBuilder();
        try (BufferedReader reader = new BufferedReader(
                new InputStreamReader(connection.getInputStream()))) {
            String line;
            while ((line = reader.readLine()) != null) body.append(line);
        }
        Matcher matcher = Pattern.compile("\"version\"\\s*:\\s*\"([^\"]+)\"")
            .matcher(body.toString());
        if (!matcher.find()) return;
        String liveVersion = matcher.group(1);
        String installedVersion = context.getPackageManager()
            .getPackageInfo(context.getPackageName(), 0).versionName;
        SharedPreferences prefs =
            context.getSharedPreferences("linkshield", Context.MODE_PRIVATE);
        prefs.edit().putString("version", liveVersion).apply();
        if (!isNewer(liveVersion, installedVersion)) return;
        if (liveVersion.equals(prefs.getString("notifiedVersion", ""))) return;
        if (notifyUpdate(context, liveVersion)) {
            prefs.edit().putString("notifiedVersion", liveVersion).apply();
        }
    }

    static boolean isNewer(String candidate, String current) {
        if (candidate == null || current == null) return false;
        String[] a = candidate.split("\\.");
        String[] b = current.split("\\.");
        int length = Math.max(a.length, b.length);
        for (int i = 0; i < length; i++) {
            int av = i < a.length ? parsePart(a[i]) : 0;
            int bv = i < b.length ? parsePart(b[i]) : 0;
            if (av != bv) return av > bv;
        }
        return false;
    }

    private static int parsePart(String part) {
        String digits = part.replaceAll("[^0-9].*$", "");
        try { return digits.isEmpty() ? 0 : Integer.parseInt(digits); }
        catch (NumberFormatException e) { return 0; }
    }

    public static void notifyEnabled(Context context) {
        createChannel(context);
        if (Build.VERSION.SDK_INT >= 33 &&
                context.checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS) !=
                    PackageManager.PERMISSION_GRANTED) return;
        Intent open = new Intent(context, MainActivity.class);
        open.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) flags |= PendingIntent.FLAG_IMMUTABLE;
        Notification.Builder builder = Build.VERSION.SDK_INT >= 26
            ? new Notification.Builder(context, CHANNEL)
            : new Notification.Builder(context);
        Notification notification = builder
            .setSmallIcon(context.getResources().getIdentifier(
                "ic_launcher", "mipmap", context.getPackageName()))
            .setContentTitle("LinkShield update notifications are on")
            .setContentText("You will be notified when a new version is available.")
            .setContentIntent(PendingIntent.getActivity(context, 1, open, flags))
            .setAutoCancel(true)
            .setPriority(Notification.PRIORITY_DEFAULT)
            .build();
        NotificationManager manager =
            (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (manager != null) manager.notify(NOTIFICATION_ID + 1, notification);
    }

    private static boolean notifyUpdate(Context context, String version) {
        createChannel(context);
        if (Build.VERSION.SDK_INT >= 33 &&
                context.checkSelfPermission(android.Manifest.permission.POST_NOTIFICATIONS) !=
                    PackageManager.PERMISSION_GRANTED) {
            return false; // ask again next launch; do not mark as notified
        }
        Intent open = new Intent(context, MainActivity.class);
        open.putExtra("openUpdate", true);
        open.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_CLEAR_TOP);
        int flags = PendingIntent.FLAG_UPDATE_CURRENT;
        if (Build.VERSION.SDK_INT >= 23) flags |= PendingIntent.FLAG_IMMUTABLE;
        PendingIntent pending = PendingIntent.getActivity(context, 0, open, flags);
        Notification.Builder builder = Build.VERSION.SDK_INT >= 26
            ? new Notification.Builder(context, CHANNEL)
            : new Notification.Builder(context);
        Notification notification = builder
            .setSmallIcon(context.getResources().getIdentifier(
                "ic_launcher", "mipmap", context.getPackageName()))
            .setContentTitle("CatLink Guard update available")
            .setContentText("Version " + version + " is ready. Tap to update.")
            .setStyle(new Notification.BigTextStyle().bigText(
                "CatLink Guard version " + version +
                " is ready. Tap to open the app and update."))
            .setContentIntent(pending)
            .setAutoCancel(true)
            .setPriority(Notification.PRIORITY_DEFAULT)
            .build();
        NotificationManager manager =
            (NotificationManager) context.getSystemService(Context.NOTIFICATION_SERVICE);
        if (manager == null) return false;
        manager.notify(NOTIFICATION_ID, notification);
        return true;
    }
}
