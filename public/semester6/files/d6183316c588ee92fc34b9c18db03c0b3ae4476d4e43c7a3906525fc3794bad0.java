import java.awt.*;
import javax.swing.*;

public class Display_Image{
    public static void main(String[] args) {
        JFrame frame= new JFrame ("Photo");
        frame.setSize(400,400);
        frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        frame.setLocationRelativeTo(null);
        frame.setLayout(new FlowLayout());
        ImageIcon image = new ImageIcon("Bipin_pfp.jpg");
        JLabel label = new JLabel(image);
        frame.add(label);
        frame.setVisible(true);
    }
}