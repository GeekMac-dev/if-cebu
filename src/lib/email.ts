import emailjs from "@emailjs/browser";

const SERVICE_ID = "service_1o4wt1p";
const PUBLIC_KEY = "hSR6l0EDVFHDERN-G";

// Template IDs (separate templates is best)
const TEMPLATE_CONFIRMATION = "template_77wgqz5"; // RSVP Confirmation
const TEMPLATE_STATUS = "template_btma0gp"; // Payment Verified / Rejected

export async function sendConfirmationEmail(code: string, formData: any) {
  try {
    await emailjs.send(
      SERVICE_ID,
      TEMPLATE_CONFIRMATION,
      {
        to_email: formData.email,
        guest_name: formData.fullName,
        confirmation_code: code,
        payment_method: formData.paymentMethod,
      },
      PUBLIC_KEY
    );
  } catch (error) {
    console.error("Failed to send confirmation email:", error);
    throw error;
  }
}

export async function sendStatusEmailEmailJS(params: {
  to_email: string;
  guest_name: string;
  confirmation_code: string;
  payment_method: string;
  status: "confirmed" | "rejected";
}) {
  try {
    await emailjs.send(
      SERVICE_ID,
      TEMPLATE_STATUS,
      {
        to_email: params.to_email,
        guest_name: params.guest_name,
        confirmation_code: params.confirmation_code,
        status: params.status, // use this in your template
      },
      PUBLIC_KEY
    );
  } catch (error) {
    console.error("Failed to send status email:", error);
    throw error;
  }
}




