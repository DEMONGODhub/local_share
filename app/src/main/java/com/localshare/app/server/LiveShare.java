package com.localshare.app.server;

import java.io.OutputStream;
import java.security.SecureRandom;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.LinkedBlockingQueue;

/** Folders that stay on the sharer's device. The host only keeps the list of names and passes each requested file from the owner's browser to the person downloading it. */
final class LiveShare {
    /** One download in progress: the downloader waits, the owner's browser feeds the bytes. */
    static final class Pipe {
        final String id, rel;
        final long size;
        final CountDownLatch arrived = new CountDownLatch(1), ready = new CountDownLatch(1), done = new CountDownLatch(1);
        volatile OutputStream out;
        volatile Share share;
        volatile boolean failed;
        Pipe(String id, String rel, long size) { this.id = id; this.rel = rel; this.size = size; }
    }

    static final class Share {
        final String id, owner, ownerName, label;
        final List<Object[]> files; // {relative path, size}
        final LinkedBlockingQueue<Pipe> queue = new LinkedBlockingQueue<Pipe>();
        volatile long seen = System.currentTimeMillis();
        Share(String id, String owner, String ownerName, String label, List<Object[]> files) {
            this.id = id; this.owner = owner; this.ownerName = ownerName; this.label = label; this.files = files;
        }
        long size(String rel) {
            for (Object[] f : files) if (f[0].equals(rel)) return (Long) f[1];
            return -1;
        }
    }

    static final long ALIVE_MS = 60000;
    private static final SecureRandom RND = new SecureRandom();
    final Map<String, Share> shares = new ConcurrentHashMap<String, Share>();
    final Map<String, Pipe> pipes = new ConcurrentHashMap<String, Pipe>();

    private static String rid() {
        byte[] r = new byte[6];
        RND.nextBytes(r);
        StringBuilder b = new StringBuilder();
        for (byte x : r) b.append(String.format("%02x", x));
        return b.toString();
    }

    /** Parses lines of "path TAB size"; keeps only safe relative paths. */
    static List<Object[]> parse(String text) {
        List<Object[]> out = new ArrayList<Object[]>();
        for (String l : text.split("\n")) {
            int t = l.lastIndexOf('\t');
            if (t < 1 || out.size() >= 5000) continue;
            String rel = l.substring(0, t);
            long size;
            try { size = Long.parseLong(l.substring(t + 1).trim()); } catch (NumberFormatException e) { continue; }
            if (size < 0 || !safe(rel)) continue;
            out.add(new Object[]{rel, size});
        }
        return out;
    }

    static boolean safe(String rel) {
        if (rel.length() == 0 || rel.length() > 400) return false;
        String[] seg = rel.split("/", -1);
        if (seg.length > 12) return false;
        for (String s : seg) {
            if (s.length() == 0 || s.length() > 150 || s.startsWith(".")) return false;
            for (int i = 0; i < s.length(); i++) { char c = s.charAt(i); if (c < 0x20 || c == 0x7f || c == '\\') return false; }
        }
        return true;
    }

    Share add(String owner, String name, String label, List<Object[]> files) {
        Share s = new Share(rid(), owner, name, label, files);
        shares.put(s.id, s);
        return s;
    }

    /** Shares whose owner is still online; the others are dropped. */
    List<Share> live() {
        long now = System.currentTimeMillis();
        List<Share> out = new ArrayList<Share>();
        for (Share s : shares.values()) {
            if (now - s.seen > ALIVE_MS) { shares.remove(s.id); continue; }
            out.add(s);
        }
        return out;
    }

    Pipe request(Share s, String rel, long size) {
        Pipe p = new Pipe(rid(), rel, size);
        p.share = s;
        pipes.put(p.id, p);
        s.queue.add(p);
        return p;
    }
}
