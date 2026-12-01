import java.awt.*;
import javax.swing.*;

public class GridBagLayout {
    public static void main(String[] args) {
        JFrame f = new JFrame("GridBagLayout");
        f.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        f.setSize(400, 300);
        java.awt.GridBagLayout layout = new java.awt.GridBagLayout();
        f.setLayout(layout);
        JPanel pnlNorth = new JPanel();
        pnlNorth.setBackground(Color.black);
        pnlNorth.setForeground(Color.white);
        pnlNorth.add(new JLabel("North"));
        pnlNorth.add(new JButton("North region Button"));
        GridBagConstraints gbc = new GridBagConstraints();
        gbc.gridx = 0;
        gbc.gridy = 0;
        f.add(pnlNorth, gbc);

        f.setVisible(true);
    }
}