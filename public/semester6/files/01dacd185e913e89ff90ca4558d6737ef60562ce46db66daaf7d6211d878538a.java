import java.net.URLConnection;
import java.net.URL;
import java.net.MalformedURLException;
import java.util.Date;

public class URL_datainfo {
    public static void main(String[] args) throws Exception {
        try {
            URL u = new URL("http://vac.edu.np/index.html");
            URLConnection uc = u.openConnection();

            if (uc.getContentEncoding() != null) {
                System.out.println("Content-encoding:" + uc.getContentEncoding());
            }
            if (uc.getDate() != 0) {
                System.out.println("Date:" + new Date(uc.getDate()));
            }
            if (uc.getLastModified() != 0) {
                System.out.println("Last modified:" + new Date(uc.getLastModified()));
            }
            if (uc.getExpiration() != 0) {
                System.out.println("Expiration date:" + new Date(uc.getExpiration()));
            }
            if (uc.getContentLength() != -1) {
                System.out.println("Content-length:" + uc.getContentLength());
            }
            //hardware address with log file generate
        } catch (MalformedURLException ex) {
            // System.err.println(ex);
            System.err.println("is not a URL I understand.");
        }
    }
}
