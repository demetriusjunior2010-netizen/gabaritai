package br.gabaritai.app;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.IBinder;
import android.os.PowerManager;

/** Mantém o app vivo enquanto a IA monta um curso, mesmo com a tela apagada ou em outro app. */
public class Trabalho extends Service {
    private static final String ANDAMENTO = "andamento", PRONTO = "pronto";
    private static final long LIMITE = 10 * 60 * 1000;
    private PowerManager.WakeLock acordado;

    @Override
    public IBinder onBind(Intent i) {
        return null;
    }

    @Override
    public int onStartCommand(Intent i, int opcoes, int id) {
        Notification n = nota(this, ANDAMENTO, i == null ? "Trabalhando" : i.getStringExtra("texto"), "Pode usar outros apps.").setOngoing(true).build();
        if (Build.VERSION.SDK_INT >= 29) startForeground(1, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC);
        else startForeground(1, n);
        if (acordado == null) {
            acordado = getSystemService(PowerManager.class).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "gabaritai:curso");
            acordado.setReferenceCounted(false);
        }
        acordado.acquire(LIMITE);
        return START_NOT_STICKY;
    }

    /** Tirar o app da lista de recentes fecha a página, e não sobra nada para esperar. */
    @Override
    public void onTaskRemoved(Intent i) {
        stopSelf();
    }

    @Override
    public void onDestroy() {
        if (acordado != null && acordado.isHeld()) acordado.release();
        super.onDestroy();
    }

    static void avisaPronto(Context c, String titulo, String texto) {
        c.getSystemService(NotificationManager.class).notify(2, nota(c, PRONTO, titulo, texto).setAutoCancel(true).build());
    }

    private static Notification.Builder nota(Context c, String canal, String titulo, String texto) {
        boolean fim = PRONTO.equals(canal);
        c.getSystemService(NotificationManager.class).createNotificationChannel(new NotificationChannel(canal, fim ? "Curso pronto" : "Montando curso", fim ? NotificationManager.IMPORTANCE_DEFAULT : NotificationManager.IMPORTANCE_LOW));
        PendingIntent abre = PendingIntent.getActivity(c, 0, new Intent(c, MainActivity.class).addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP), PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
        return new Notification.Builder(c, canal).setSmallIcon(R.drawable.nota).setContentTitle(titulo).setContentText(texto).setContentIntent(abre);
    }
}
