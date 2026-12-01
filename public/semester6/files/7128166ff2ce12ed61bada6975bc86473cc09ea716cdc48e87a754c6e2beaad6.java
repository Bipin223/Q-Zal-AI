import java.net.*;

public class Retrieve_Ip_MAC {
    public static void main(String[] args) {
        try {
            // Get local host information
            InetAddress ip = InetAddress.getLocalHost();
            // Display IP address
            System.out.println("IP Address: " + ip.getHostAddress());
            // Get network interface using IP address
            NetworkInterface network = NetworkInterface.getByInetAddress(ip);
            // Get MAC address
            byte[] mac = network.getHardwareAddress();
            // Display MAC address
            if (mac != null) {
                StringBuilder macAddress = new StringBuilder();
                for (int i = 0; i < mac.length; i++) {
                    macAddress.append(String.format("%02X%s",
                            mac[i],
                            (i < mac.length - 1) ? "-" : ""));
                }
                System.out.println("MAC Address: " + macAddress);
            } else {
                System.out.println("MAC Address: Not available");
            }
        } catch (Exception e) {
            System.out.println("Error: " + e.getMessage());
        }
    }
}