import java.net.*;
import java.nio.charset.StandardCharsets;

public class URLDecoding {
    public static void main(String[] args) {
        String text = "Hello World! Welcome to Java";
        String encodedText = URLEncoder.encode(text, StandardCharsets.UTF_8);
        String decodedText = URLDecoder.decode(encodedText, StandardCharsets.UTF_8);

        System.out.println("Original text: " + text);
        System.out.println("Encoded text: " + encodedText);
        System.out.println("Decoded text: " + decodedText);
    }
}
