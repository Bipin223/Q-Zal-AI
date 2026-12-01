import java.awt.FlowLayout;
import java.awt.event.KeyAdapter;
import java.awt.event.KeyEvent;
import javax.swing.*;

public class KeyAdapterExample extends JFrame {
	JTextField textField;
	JLabel message;

	public KeyAdapterExample() {
		setTitle("Key Adapter Example");
		setLayout(new FlowLayout());

		textField = new JTextField(15);
		message = new JLabel("Type something.");

		add(new JLabel("Enter text:"));
		add(textField);
		add(message);

		textField.addKeyListener(new KeyAdapter() {
			public void keyPressed(KeyEvent event) {
				message.setText("You pressed: " + event.getKeyChar());
			}
		});

		setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
		setSize(350, 150);
		setLocationRelativeTo(null);
	}

	public static void main(String[] args) {
		KeyAdapterExample window = new KeyAdapterExample();
		window.setVisible(true);
	}
}
