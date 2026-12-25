package com.localshare.app.server;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.charset.Charset;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.util.ArrayList;
import java.util.List;

/** Files one person sends to another person through the host phone. Each share is a folder with a small .meta file; nothing else is stored. */
final class PersonalShare {
    static final class Meta {
        String id, from, fromName, to, toName, label;
        long created, exp; // exp 0 = until someone deletes it
    }

    private static final Charset UTF8 = Charset.forName("UTF-8");
    private static final SecureRandom RND = new SecureRandom();
    final File root;

    PersonalShare(File root) { this.root = root; root.mkdirs(); }

    /** A short public handle for a device. The device id itself stays private to the host. */
    static String uid(String device) {
        try {
            byte[] d = MessageDigest.getInstance("SHA-256").digest(("uid|" + device).getBytes(UTF8));
            StringBuilder b = new StringBuilder();
            for (int i = 0; i < 6; i++) b.append(String.format("%02x", d[i]));
            return b.toString();
        } catch (Exception e) { return ""; }
    }

    private static String one(String s) { return s == null ? "" : s.replace('\n', ' ').replace('\r', ' '); }

    String create(String from, String fromName, String to, String toName, String label, long hours) throws IOException {
        byte[] r = new byte[6];
        RND.nextBytes(r);
        StringBuilder id = new StringBuilder();
        for (byte x : r) id.append(String.format("%02x", x));
        File d = new File(root, id.toString());
        if (!d.mkdirs()) throw new IOException("mkdir");
        long now = System.currentTimeMillis();
        String m = "from=" + from + "\nfromName=" + one(fromName) + "\nto=" + to + "\ntoName=" + one(toName) + "\nlabel=" + one(label)
                + "\ncreated=" + now + "\nexp=" + (hours > 0 ? now + Math.min(hours, 24 * 365) * 3600000L : 0) + "\n";
        FileOutputStream o = new FileOutputStream(new File(d, ".meta"));
        try { o.write(m.getBytes(UTF8)); } finally { o.close(); }
        return id.toString();
    }

    Meta get(String id) {
        if (id == null || !id.matches("[0-9a-f]{12}")) return null;
        File f = new File(new File(root, id), ".meta");
        if (!f.isFile()) return null;
        Meta m = new Meta();
        m.id = id;
        try {
            FileInputStream in = new FileInputStream(f);
            byte[] b = new byte[(int) Math.min(f.length(), 4096)];
            int n = 0, k;
            while (n < b.length && (k = in.read(b, n, b.length - n)) > 0) n += k;
            in.close();
            for (String l : new String(b, 0, n, UTF8).split("\n")) {
                int i = l.indexOf('=');
                if (i < 1) continue;
                String k2 = l.substring(0, i), v = l.substring(i + 1);
                if (k2.equals("from")) m.from = v; else if (k2.equals("fromName")) m.fromName = v; else if (k2.equals("to")) m.to = v;
                else if (k2.equals("toName")) m.toName = v; else if (k2.equals("label")) m.label = v;
                else if (k2.equals("created")) m.created = Long.parseLong(v); else if (k2.equals("exp")) m.exp = Long.parseLong(v);
            }
        } catch (IOException e) { return null; } catch (NumberFormatException e) { return null; }
        return m.from == null || m.to == null ? null : m;
    }

    /** Where a file of this share goes; null if the relative path is not safe. */
    File dest(String id, String rel) {
        if (get(id) == null || rel == null || rel.length() > 400) return null;
        String[] seg = rel.split("/");
        if (seg.length == 0 || seg.length > 12) return null;
        File f = new File(root, id);
        for (String s : seg) {
            if (s.length() == 0 || s.length() > 150 || s.startsWith(".")) return null;
            for (int i = 0; i < s.length(); i++) { char c = s.charAt(i); if (c < 0x20 || c == 0x7f || c == '\\') return null; }
            f = new File(f, s);
        }
        f.getParentFile().mkdirs();
        return f;
    }

    /** Files of a share: relative path then size. */
    List<Object[]> files(String id) {
        List<Object[]> out = new ArrayList<Object[]>();
        walk(new File(root, id), "", out, 0);
        return out;
    }

    private void walk(File d, String pre, List<Object[]> out, int depth) {
        File[] fs = d.listFiles();
        if (fs == null || depth > 12 || out.size() > 5000) return;
        java.util.Arrays.sort(fs);
        for (File f : fs) {
            if (f.getName().startsWith(".")) continue;
            if (f.isDirectory()) walk(f, pre + f.getName() + "/", out, depth + 1);
            else out.add(new Object[]{pre + f.getName(), f.length()});
        }
    }

    /** Removes expired shares and returns every live one. */
    List<Meta> all() {
        List<Meta> out = new ArrayList<Meta>();
        File[] ds = root.listFiles();
        if (ds == null) return out;
        long now = System.currentTimeMillis();
        for (File d : ds) {
            Meta m = get(d.getName());
            if (m == null) continue;
            if (m.exp > 0 && m.exp < now) { delete(m.id); continue; }
            out.add(m);
        }
        return out;
    }

    void delete(String id) {
        if (id == null || !id.matches("[0-9a-f]{12}")) return;
        rm(new File(root, id));
    }

    private static void rm(File f) {
        File[] c = f.listFiles();
        if (c != null) for (File x : c) rm(x);
        f.delete();
    }
}
