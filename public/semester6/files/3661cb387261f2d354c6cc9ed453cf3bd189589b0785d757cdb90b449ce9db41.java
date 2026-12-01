import java.net.*;

public class IPV4_IPV6 {
    public static void main(String[] args) {
        try {
            String ip = "192.168.1.1";
            InetAddress address = InetAddress.getByName(ip);
            if (address instanceof java.net.Inet4Address) {
                System.out.println(ip + " is an IPv4 address.");
            } else if (address instanceof java.net.Inet6Address) {
                System.out.println(ip + " is an IPv6 address.");
            } else {
                System.out.println("Unknown IP address type.");
            }
        } catch (Exception e) {
            System.out.println("Invalid IP address.");
        }
    }
}
