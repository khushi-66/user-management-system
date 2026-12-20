package com.isrdc.utils;

import org.springframework.stereotype.Component;

import com.isrdc.entities.Contact;

@Component
public class EmailPage {
	
	
	public String contactMessagePage(Contact contact) {

	    return """
	        <!DOCTYPE html>
	        <html>
	        <head>
	            <meta charset="UTF-8">
	            <meta name="viewport" content="width=device-width, initial-scale=1.0">
	        </head>
	        <body style="margin:0; padding:0; background-color:#f4f6f9;
	                     font-family:Arial, Helvetica, sans-serif;">

	            <div style="max-width:650px; margin:30px auto; padding:20px;">

	                <div style="background:#2563eb; padding:25px;
	                            border-radius:10px 10px 0 0; color:white;">

	                    <h2 style="margin:0; font-size:23px;">
	                        New Contact Message
	                    </h2>

	                    <p style="margin:10px 0 0; font-size:14px;">
	                        CareerPilot AI - Contact Form Notification
	                    </p>
	                </div>

	                <div style="background:white; padding:30px;
	                            border:1px solid #e5e7eb;">

	                    <h3 style="color:#1f2937; margin-top:0;">
	                        You have received a new message!
	                    </h3>

	                    <p style="color:#6b7280; font-size:14px;">
	                        A visitor has submitted a message through your
	                        website's contact form. Here are the details:
	                    </p>

	                    <table style="width:100%; border-collapse:collapse;
	                                  margin-top:20px; font-size:14px;">

	                        <tr>
	                            <td style="padding:12px; background:#f9fafb;
	                                       color:#6b7280; width:110px;">
	                                Name
	                            </td>
	                            <td style="padding:12px; color:#111827;">
	                                %s
	                            </td>
	                        </tr>

	                        <tr>
	                            <td style="padding:12px; background:#f9fafb;
	                                       color:#6b7280;">
	                                Email
	                            </td>
	                            <td style="padding:12px; color:#2563eb;">
	                                %s
	                            </td>
	                        </tr>

	                        <tr>
	                            <td style="padding:12px; background:#f9fafb;
	                                       color:#6b7280;">
	                                Phone
	                            </td>
	                            <td style="padding:12px; color:#111827;">
	                                %s
	                            </td>
	                        </tr>

	                        <tr>
	                            <td style="padding:12px; background:#f9fafb;
	                                       color:#6b7280;">
	                                Subject
	                            </td>
	                            <td style="padding:12px; color:#111827;">
	                                %s
	                            </td>
	                        </tr>

	                    </table>

	                    <div style="margin-top:25px; padding:20px;
	                                background:#f9fafb; border-left:4px solid #2563eb;
	                                border-radius:5px;">

	                        <h4 style="margin:0 0 12px; color:#1f2937;">
	                            Message
	                        </h4>

	                        <p style="margin:0; color:#4b5563;
	                                  font-size:14px; line-height:1.7;
	                                  white-space:pre-wrap;">%s</p>
	                    </div>

	                    <p style="margin-top:25px; color:#6b7280;
	                              font-size:13px;">
	                        You can reply directly to this email to respond
	                        to the visitor.
	                    </p>

	                </div>

	                <div style="background:#f9fafb; padding:18px;
	                            text-align:center; border:1px solid #e5e7eb;
	                            border-top:none; border-radius:0 0 10px 10px;">

	                    <p style="margin:0; color:#9ca3af; font-size:12px;">
	                        This is an automated notification from CareerPilot AI.
	                    </p>

	                    <p style="margin:8px 0 0; color:#9ca3af; font-size:12px;">
	                        © CareerPilot AI. All rights reserved.
	                    </p>

	                </div>

	            </div>
	        </body>
	        </html>
	        """.formatted(
	            escapeHtml(contact.getName()),
	            escapeHtml(contact.getEmail()),
	            escapeHtml(contact.getPhone()),
	            escapeHtml(contact.getSubject()),
	            escapeHtml(contact.getMessage())
	        );
	}

	private String escapeHtml(String value) {
	    if (value == null) return "";
	    return value.replace("&", "&amp;")
	                .replace("<", "&lt;")
	                .replace(">", "&gt;")
	                .replace("\"", "&quot;")
	                .replace("'", "&#39;");
	}

	public String wlcPage (String username,String link) {
		
		
		return "<!DOCTYPE html> \r\n"
				+ "             <html lang=\"en\"> \r\n"
				+ "            <head> \r\n"
				+ "     <meta charset=\"UTF-8\">\r\n"
				+ "     <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\"> \r\n"
				+ "     <title>Email Verification</title> \r\n"
				+ "      <link rel=\"stylesheet\" href=\"https://cdn.jsdelivr.net/npm/bootstrap@5.3.8/dist/css/bootstrap.min.css\">\r\n"
				+ "            </link>\r\n"
				+ "    </head> \r\n"
				+ "     <body> \r\n"
				+ "        <div style=\"\r\n"
				+ "max-width:600px;\r\n"
				+ "margin:auto;\r\n"
				+ "background:white;\r\n"
				+ "padding:30px;\r\n"
				+ "border-radius:10px;\r\n"
				+ "box-shadow:0 0 10px rgba(0,0,0,.1);>\r\n"
				+ "\r\n"
				+ "<h4 style=\"color:#28a745;\">Hello "+ username+"</h4> \r\n"
				+ "     <p >  </p> \r\n"
				+ "    <p >Thank you for  creating account. <br>Please verify your account To login . <br>To verify account click the button below . <br>This Verification Link will expire in 24 hours </p> \r\n"
				+ "     \r\n"
				+ "    <a href=\"" + link + "\" style=\""
				+ "background:#0d6efd;"
				+ "color:#ffffff;"
				+ "padding:14px 30px;"
				+ "text-decoration:none;"
				+ "border-radius:5px;"
				+ "display:inline-block;"
				+ "font-weight:bold;"
				+ "\">Verify Email</a>\r\n"

				+ "    <p style=\"margin-top:20px;color:#555;font-size:14px;\">"
				+ "If the verification button doesn't work, copy and paste this URL into your browser:<br>"
				+ "<a href=\"" + link + "\" style=\"color:#0d6efd;word-break:break-all;\">"
				+ link
				+ "</a></p>\r\n"

				+ "    <p style=\"color:#444;\">Regards,<br><strong>Team CodeCrafters</strong></p>\r\n"

				+ "    <p style=\"font-size:12px;color:#888;\">"
				+ "This email is automated. Please do not reply."
				+ "</p>\r\n"

				+ "    <div style=\"margin-top:20px;text-align:center;font-size:12px;color:#999;\">"
				+ "© 2026 CareerPiolet AI System"
				+ "</div>\r\n"

				+ "</div>\r\n"
				+ "</body>\r\n"
				+ "</html>";
	}
	
	public String emailUpdateVerificationPage(String username, String email, String link) {

	    return "<!DOCTYPE html>\r\n"
	            + "<html lang=\"en\">\r\n"
	            + "<head>\r\n"
	            + "<meta charset=\"UTF-8\">\r\n"
	            + "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\">\r\n"
	            + "<title>Email Update Verification</title>\r\n"
	            + "</head>\r\n"

	            + "<body style=\"margin:0;padding:30px;background:#f4f6f9;font-family:Arial,sans-serif;\">\r\n"

	            + "<div style=\"max-width:600px;margin:auto;background:white;padding:30px;"
	            + "border-radius:10px;box-shadow:0 0 10px rgba(0,0,0,.1);\">\r\n"

	            + "<h2 style=\"color:#0d6efd;text-align:center;\">Email Address Update</h2>\r\n"

	            + "<h4 style=\"color:#333;\">Hello " + username + ",</h4>\r\n"

	            + "<p style=\"color:#444;line-height:1.6;\">"
	            + "We received a request to update the email address associated with your account."
	            + "</p>\r\n"

	            + "<p style=\"color:#444;line-height:1.6;\">"
	            + "Please verify your new email address by clicking the button below."
	            + "</p>\r\n"

	            + "<p style=\"background:#f4f6f9;padding:12px;border-radius:5px;\">"
	            + "<strong>New Email Address:</strong> " + email
	            + "</p>\r\n"

	            + "<div style=\"text-align:center;margin:30px 0;\">\r\n"

	            + "<a href=\"" + link + "\" style=\""
	            + "background:#0d6efd;"
	            + "color:#ffffff;"
	            + "padding:14px 30px;"
	            + "text-decoration:none;"
	            + "border-radius:5px;"
	            + "display:inline-block;"
	            + "font-weight:bold;"
	            + "\">Verify New Email</a>\r\n"

	            + "</div>\r\n"

	            + "<p style=\"color:#555;font-size:14px;line-height:1.6;\">"
	            + "This verification link will expire in 24 hours. "
	            + "This verification link will work only once after one time clicking .it will be invalid "
	            + "Your email address will be updated only after successful verification."
	            + "</p>\r\n"

	            + "<p style=\"margin-top:20px;color:#555;font-size:14px;\">"
	            + "If the verification button doesn't work, copy and paste this URL into your browser:<br>"
	            + "<a href=\"" + link + "\" style=\"color:#0d6efd;word-break:break-all;\">"
	            + link
	            + "</a></p>\r\n"

	            + "<p style=\"color:#444;\">"
	            + "If you did not request this email change, please ignore this email."
	            + "</p>\r\n"

	            + "<p style=\"color:#444;\">Regards,<br><strong>Team CodeCrafters</strong></p>\r\n"

	            + "<p style=\"font-size:12px;color:#888;\">"
	            + "This email is automated. Please do not reply."
	            + "</p>\r\n"

	            + "<div style=\"margin-top:20px;text-align:center;font-size:12px;color:#999;\">"
	            + "© 2026 CareerPiolet AI System"
	            + "</div>\r\n"

	            + "</div>\r\n"
	            + "</body>\r\n"
	            + "</html>";
	}
	
	
	public String passwordResetPage(String username,String link) {
		
		
		return "<!DOCTYPE html>\r\n"
				+ "<html>\r\n"
				+ "\r\n"
				+ "<head>\r\n"
				+ "    <meta charset=\"UTF-8\">\r\n"
				+ "    <title>Password Reset</title>\r\n"
				+ "</head>\r\n"
				+ "\r\n"
				+ "<body style=\"margin:0;padding:0;background:#f4f6f9;font-family:Arial,sans-serif;\">\r\n"
				+ "\r\n"
				+ "    <table width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" style=\"padding:40px 0;\">\r\n"
				+ "        <tr>\r\n"
				+ "            <td align=\"center\">\r\n"
				+ "\r\n"
				+ "                <table width=\"600\" cellpadding=\"0\" cellspacing=\"0\"\r\n"
				+ "                    style=\"background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 5px 15px rgba(0,0,0,.08);\">\r\n"
				+ "\r\n"
				+ "                    <!-- Header -->\r\n"
				+ "                    <tr>\r\n"
				+ "                        <td align=\"center\"\r\n"
				+ "                            style=\"background:#0d6efd;padding:25px;color:#ffffff;\">\r\n"
				+ "\r\n"
				+ "                            <h2 style=\"margin:0;\">\r\n"
				+ "                                CareerPiolet AI \r\n"
				+ "                            </h2>\r\n"
				+ "\r\n"
				+ "                        </td>\r\n"
				+ "                    </tr>\r\n"
				+ "\r\n"
				+ "                    <!-- Body -->\r\n"
				+ "                    <tr>\r\n"
				+ "                        <td style=\"padding:40px;\">\r\n"
				+ "\r\n"
				+ "                            <h2 style=\"margin-top:0;color:#333;\">\r\n"
				+ "                                Reset Your Password\r\n"
				+ "                            </h2>\r\n"
				+ "\r\n"
				+ "                            <p style=\"color:#555;font-size:16px;line-height:1.6;\">\r\n"
				+ "                                Hello "+username +",\r\n"
				                                
				+ "                            </p>\r\n"
				+ "\r\n"
				+ "                            <p style=\"color:#555;font-size:16px;line-height:1.6;\">\r\n"
				+ "                                We received a request to reset the password for your account.\r\n"
				+ "                                Click the button below to create a new password.\r\n"
				+ "                            </p>\r\n"
				+ "\r\n"
				+ "                            <div style=\"text-align:center;margin:35px 0;\">\r\n"
				
                 + "                                   <a href=\"" + link + "\" "
				+ "                                    style=\"\r\n"
				+ "                                    background:#0d6efd;\r\n"
				+ "                                    color:#ffffff;\r\n"
				+ "                                    text-decoration:none;\r\n"
				+ "                                    padding:15px 35px;\r\n"
				+ "                                    border-radius:6px;\r\n"
				+ "                                    font-size:16px;\r\n"
				+ "                                    font-weight:bold;\r\n"
				+ "                                    display:inline-block;\">\r\n"
				+ "                                    Reset Password\r\n"
				+ "                                </a>\r\n"
				+ "\r\n"
				+ "                            </div>\r\n"
				+ "\r\n"
				+ "                            <p style=\"color:#555;font-size:15px;line-height:1.6;\">\r\n"
				+ "                                For your security, this password reset link will expire in\r\n"
				+ "                                <strong>15 minutes</strong>.\r\n"
				+ "                            </p>\r\n"
				+ "\r\n"
				+ "                            <p style=\"color:#555;font-size:15px;line-height:1.6;\">\r\n"
				+ "                                If you didn't request a password reset, you can safely ignore this email.\r\n"
				+ "                                Your password will remain unchanged.\r\n"
				+ "                            </p>\r\n"
				+ "\r\n"
				+ "                            <hr style=\"border:none;border-top:1px solid #eeeeee;margin:35px 0;\">\r\n"
				+ "\r\n"
				+ "                            <p style=\"font-size:13px;color:#888;\">\r\n"
				+ "                                If the button doesn't work, copy and paste the following link into your browser:\r\n"
				+ "                            </p>\r\n"
				+ "\r\n"
				+ "<p style=\"word-break:break-all;font-size:13px;color:#0d6efd;\">"
				   + link
				+ "</p>"
				+ "\r\n"
				+ "                        </td>\r\n"
				+ "                    </tr>\r\n"
				+ "\r\n"
				+ "                    <!-- Footer -->\r\n"
				+ "                    <tr>\r\n"
				+ "                        <td align=\"center\"\r\n"
				+ "                            style=\"background:#f8f9fa;padding:20px;font-size:13px;color:#777;\">\r\n"
				+ "\r\n"
				+ "                            © 2026 CareerPiolet AI System\r\n"
				+ "\r\n"
				+ "                            <br><br>\r\n"
				+ "\r\n"
				+ "                            This is an automated email. Please do not reply to this message.\r\n"
				+ "\r\n"
				+ "                        </td>\r\n"
				+ "                    </tr>\r\n"
				+ "\r\n"
				+ "                </table>\r\n"
				+ "\r\n"
				+ "            </td>\r\n"
				+ "        </tr>\r\n"
				+ "    </table>\r\n"
				+ "\r\n"
				+ "</body>\r\n"
				+ "\r\n"
				+ "</html>";
	}
	
	

}
