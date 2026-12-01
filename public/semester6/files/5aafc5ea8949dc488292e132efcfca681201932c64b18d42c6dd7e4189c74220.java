import java.awt.*;
import javax.swing.*;

public class JMenuExample extends JFrame {
    JMenuExample() {
        // Create a menu bar
        JMenuBar mb = new JMenuBar();

        // Create menus
        JMenu m1 = new JMenu("File");
        JMenu m2 = new JMenu("Edit");

        // Create menu items
        JMenuItem m11 = new JMenuItem("Open");
        JMenuItem m12 = new JMenuItem("Save");
        JMenuItem m13 = new JMenuItem("Exit");
        JMenuItem m21 = new JMenuItem("Cut");
        JMenuItem m22 = new JMenuItem("Copy");
        JMenuItem m23 = new JMenuItem("Paste");

        // Add menu items to menus
        m1.add(m11);
        m1.add(m12);
        m1.add(m13);
        m2.add(m21);
        m2.add(m22);
        m2.add(m23);

        // Add menus to menu bar
        mb.add(m1);
        mb.add(m2);

        // Set the menu bar for the frame
        setJMenuBar(mb);

        // Set frame properties
        setSize(400, 400);
        setLayout(null);
        setVisible(true);
    }

    public static void main(String args[]) {
        new JMenuExample();
        new PopupMenu(); // do this as well to see the popup menu example

        //Alt press garda aaune ra bina alt press garda aaune menu bar ko example garnu parne

        //mero naam k ho? vanideu na kasaile....

        // 5 mcqs ( marks ), 5 short(3)--1 choice, 1 long ()--No choice  total 20 marks



    }
}