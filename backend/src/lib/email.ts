import { Resend } from "resend";

const resend = new Resend("");

export async function sendWelcomeEmail(email: string, username: string) {
  try {
    const { data, error } = await resend.emails.send({
      from: "Roy Indie <hello@yourverifieddomain.com>",
      to: [email],
      subject: "Welocme to Exchaneg!",
      text: `Hi ${username}, \n\nWelcome to Exchange! Your account is ready.`,
    });
    if (error) {
      return console.log({ error });
    }
    console.log("Email sent Successfuly!", { data });
  } catch (err) {
    return console.log(err);
  }
}
