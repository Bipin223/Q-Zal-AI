import java.awt.*;
import  javax.swing.*;
public class BorderLayout {
    public static void main(String[] args) {
        JFrame f = new JFrame("BorderLayout");
        f.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        f.setSize(400, 300);
        java.awt.BorderLayout layout = new java.awt.BorderLayout(10, 10);
        f.setLayout(layout);
        JPanel pnlNorth = new JPanel();
        pnlNorth.setBackground(Color.black);
        pnlNorth.setForeground(Color.white);
        pnlNorth.add(new JLabel("North"));
        pnlNorth.add( new JButton("North region Button"));
        f.add(pnlNorth, java.awt.BorderLayout.NORTH);



        f.setVisible(true);
    }
}
