import java.net.InetAddress;
import java.util.Scanner;

public class IPVersionCheck {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        System.out.print("Enter an IP address: ");
        String ip = sc.nextLine();
        try {
            InetAddress address = InetAddress.getByName(ip);
            if (address instanceof java.net.Inet4Address) {
                System.out.println("The IP address is IPv4.");
            } else if (address instanceof java.net.Inet6Address) {
                System.out.println("The IP address is IPv6.");
            }
        } catch (Exception e) {
            System.out.println("Invalid IP address.");
        }
        sc.close();
    }
}