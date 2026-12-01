import java.awt.*;
import java.awt.event.*;
import javax.swing.*;

public class JMenu_1_Example {
    public static void main(String[] args) {
        JFrame frame = new JFrame("JMenu Example");
        frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        frame.setSize(500, 400);
        frame.setLocationRelativeTo(null);
        frame.setLayout(new java.awt.BorderLayout());

        // Menu Bar
        JMenuBar menuBar = new JMenuBar();

        JMenu fileMenu = new JMenu("File");
        JMenu editMenu = new JMenu("Edit");

        JMenuItem openItem = new JMenuItem("Open");
        JMenuItem saveItem = new JMenuItem("Save");
        JMenuItem exitItem = new JMenuItem("Exit");
        JMenuItem cutItem = new JMenuItem("Cut");
        JMenuItem copyItem = new JMenuItem("Copy");
        JMenuItem pasteItem = new JMenuItem("Paste");

        fileMenu.add(openItem);
        fileMenu.add(saveItem);
        fileMenu.addSeparator();
        fileMenu.add(exitItem);

        editMenu.add(cutItem);
        editMenu.add(copyItem);
        editMenu.add(pasteItem);

        menuBar.add(fileMenu);
        menuBar.add(editMenu);
        frame.setJMenuBar(menuBar);

        // Tool Bar
        JToolBar toolbar = new JToolBar();

        JButton button1 = new JButton("Button 1");
        JButton button2 = new JButton("Button 2");
        JButton button3 = new JButton("Button 3");
        JButton button4 = new JButton("Button 4");

        button1.setToolTipText("Click Button 1");
        button2.setToolTipText("Click Button 2");
        button3.setToolTipText("Click Button 3");
        button4.setToolTipText("Click Button 4");

        toolbar.add(button1);
        toolbar.add(button2);
        toolbar.addSeparator(new Dimension(10, 30));
        toolbar.add(button3);
        toolbar.add(button4);

        frame.add(toolbar, java.awt.BorderLayout.NORTH);

        // Action listeners
        button1.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                JOptionPane.showMessageDialog(frame, "Button 1 clicked");
            }
        });

        button2.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                JOptionPane.showMessageDialog(frame, "Button 2 clicked");
            }
        });

        button3.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                JOptionPane.showMessageDialog(frame, "Button 3 clicked");
            }
        });

        button4.addActionListener(new ActionListener() {
            @Override
            public void actionPerformed(ActionEvent e) {
                JOptionPane.showMessageDialog(frame, "Button 4 clicked");
            }
        });

        openItem.addActionListener(e -> JOptionPane.showMessageDialog(frame, "Open selected"));
        saveItem.addActionListener(e -> JOptionPane.showMessageDialog(frame, "Save selected"));
        exitItem.addActionListener(e -> System.exit(0));
        cutItem.addActionListener(e -> JOptionPane.showMessageDialog(frame, "Cut selected"));
        copyItem.addActionListener(e -> JOptionPane.showMessageDialog(frame, "Copy selected"));
        pasteItem.addActionListener(e -> JOptionPane.showMessageDialog(frame, "Paste selected"));

        JLabel label = new JLabel("Welcome to Swing Menu Demo", SwingConstants.CENTER);
        label.setFont(new Font("Arial", Font.BOLD, 18));
        frame.add(label, java.awt.BorderLayout.CENTER);

        frame.setVisible(true);
    }
}
