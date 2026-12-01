import java.awt.FlowLayout;
import java.awt.event.FocusAdapter;
import java.awt.event.FocusEvent;
import javax.swing.*;

public class Focus_Adapter extends JFrame {
	JTextField firstName;
	JTextField lastName;
	JLabel message;

	public Focus_Adapter() {
		setTitle("Focus Adapter Example");
		setLayout(new FlowLayout());

		firstName = new JTextField(12);
		lastName = new JTextField(12);
		message = new JLabel("Click inside a text field.");

		add(new JLabel("First name:"));
		add(firstName);
		add(new JLabel("Last name:"));
		add(lastName);
		add(message);

		FocusAdapter focusHandler = new FocusAdapter() {
			public void focusGained(FocusEvent event) {
				message.setText("Text field selected.");
			}

			public void focusLost(FocusEvent event) {
				message.setText("Text field lost focus.");
			}
		};

		firstName.addFocusListener(focusHandler);
		lastName.addFocusListener(focusHandler);

		setDefaultCloseOperation(JFrame.EXIT_ON_CLOSE);
		setSize(350, 180);
		setLocationRelativeTo(null);
	}

	public static void main(String[] args) {
		Focus_Adapter window = new Focus_Adapter();
		window.setVisible(true);
	}
}
