import java.awt.*;
import javax.swing.*;

public class swingBasicComponents {
    public static void main(String[] args) {
        JFrame frame = new JFrame("Basic Swing Components");
        frame.setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
        frame.setLayout(new FlowLayout());
        frame.setSize(500, 600);

        JLabel label = new JLabel("Hello, Swing!");
        frame.add(label);

        JButton button = new JButton("Click Me");
        frame.add(button);

        JToggleButton toggleButton = new JToggleButton("Toggle");
        frame.add(toggleButton);

        JTextField textField = new JTextField("Enter text", 15);
        frame.add(textField);

        JPasswordField passwordField = new JPasswordField(15);
        frame.add(passwordField);

        JCheckBox checkBox = new JCheckBox("Accept terms");
        frame.add(checkBox);

        JRadioButton radioButton1 = new JRadioButton("Male");
        JRadioButton radioButton2 = new JRadioButton("Female");
        ButtonGroup group = new ButtonGroup();
        group.add(radioButton1);
        group.add(radioButton2);
        frame.add(radioButton1);
        frame.add(radioButton2);

        JComboBox<String> comboBox = new JComboBox<>(
                new String[]{"Java", "Python", "C++"});
        frame.add(comboBox);

        JList<String> list = new JList<>(new String[]{"Red", "Green", "Blue"});
        frame.add(new JScrollPane(list));

        JTextArea textArea = new JTextArea("Write a message", 4, 15);
        frame.add(new JScrollPane(textArea));

        JSpinner spinner = new JSpinner();
        frame.add(spinner);

        JSlider slider = new JSlider(0, 100, 50);
        frame.add(slider);

        JProgressBar progressBar = new JProgressBar(0, 100);
        progressBar.setValue(50);
        frame.add(progressBar);

        JScrollBar scrollBar = new JScrollBar(
                JScrollBar.HORIZONTAL, 50, 10, 0, 100);
        frame.add(scrollBar);

        JMenuBar menuBar = new JMenuBar();
        JMenu fileMenu = new JMenu("File");
        JMenuItem newItem = new JMenuItem("New");
        JMenuItem exitItem = new JMenuItem("Exit");
        fileMenu.add(newItem);
        fileMenu.add(exitItem);
        menuBar.add(fileMenu);
        frame.setJMenuBar(menuBar);

        frame.setVisible(true);
    }
}
