import java.net.*;
import java.io.*;

public class Uri_data {
    public static void main(String[] args) {
        try {
            URI uri = new URI("https://www.vac.edu.np");
            System.out.println("URI: " + uri);
            System.out.println("Protocol: " + uri.getScheme());
            System.out.println("Authority: " + uri.getAuthority());
            System.out.println("Host: " + uri.getHost());
            System.out.println("Port: " + uri.getPort());
            System.out.println("File: " + uri.getPath());
            System.out.println("Path: " + uri.getPath());
            System.out.println("Query: " + uri.getQuery());
            System.out.println("Ref: " + uri.getFragment());

        } catch (URISyntaxException e) {
            System.out.println(e);
        }






}
}