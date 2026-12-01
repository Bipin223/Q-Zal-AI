import java.net.*;

public class Absoluteurl {
    public static void main(String[] args) {
        try {
            URL absoluteUrl = new URL("https://www.vac.edu.np/about");

            System.out.println("Absolute URL: " + absoluteUrl);
        } catch (MalformedURLException e) {
            System.out.println(e);
        }
    }
}