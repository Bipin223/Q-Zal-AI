import java.awt.*;
import java.awt.event.*;
import javax.swing.*;

public class CardLayoutDemo {
    public static void main(String[] args) {
        JFrame f = new JFrame("CardLayout Demo");
        f.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        f.setSize(400, 250);
        f.setLocationRelativeTo(null);

        // Deck panel using CardLayout
        final CardLayout cl = new CardLayout();
        final JPanel deckPanel = new JPanel(cl);

        // Adding cards with valid RGB values (0-255)
        for (int i = 1; i <= 6; i++) {
            JPanel card = new JPanel();
            card.setBackground(new Color(30 * i, 100 + i * 10, 200)); // Max Red is 180 (valid)
            card.add(new JLabel("Card " + i));
            deckPanel.add(card, "card" + i);
        }

        // Navigation buttons
        JButton prev = new JButton("Previous");
        JButton next = new JButton("Next");

        // ActionListeners using anonymous classes (no lambdas)
        prev.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                cl.previous(deckPanel);
            }
        });

        next.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                cl.next(deckPanel);
            }
        });

        // Button control panel
        JPanel btnPanel = new JPanel();
        btnPanel.add(prev);
        btnPanel.add(next);

        // Frame Layout Assembly
        f.add(deckPanel, java.awt.BorderLayout.CENTER);
        f.add(btnPanel, java.awt.BorderLayout.SOUTH);

        f.setVisible(true);
    }
}