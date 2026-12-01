import java.net.*;
public class Relativeurl {
    public static void main(String[] args) {
        try {
            URL baseUrl = new URL("https://www.vac.edu.np");
            URL resolvedUrl = new URL(baseUrl, "/about");

            System.out.println("Base URL: " + baseUrl);
            System.out.println("Relative URL: /about");
            System.out.println("Resolved URL: " + resolvedUrl);

        } catch (MalformedURLException e) {
            System.out.println(e);
        }
    }
}
