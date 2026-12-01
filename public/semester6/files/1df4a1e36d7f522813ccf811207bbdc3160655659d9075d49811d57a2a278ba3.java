import java.net.*;
import java.io.*; //Exception

public class ArbitaryHeaderField {
    public static void main(String[] args) {
        String url = "https://fohss.tu.edu.np";
        try {
            URL u = new URL(url);
            HttpURLConnection huc = (HttpURLConnection) u.openConnection();
            for (int i = 1; i <= 8; i++) {
                String header = huc.getHeaderField(i);
                if (header == null)
                    break;
                System.out.println(huc.getHeaderFieldKey(i) + ":" + header);
            }
        }

        catch (MalformedURLException ex) {
            System.out.println(url + " is not a URL I understand");

        } catch (IOException ex) {
            System.out.println(ex);
        }

    }
}
