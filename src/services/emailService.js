// src/services/emailService.js
const nodemailer = require('nodemailer');
require('dotenv').config();

class EmailService {
  constructor() {
    this.transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      secure: process.env.SMTP_SECURE === 'true',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
  }

  async send(to, subject, htmlContent) {
    try {
      const info = await this.transporter.sendMail({
        from: process.env.EMAIL_FROM,
        to,
        subject,
        html: htmlContent
      });

      console.log(`✉️ Email enviado para ${to}: ${info.messageId}`);
      return { success: true, messageId: info.messageId };
    } catch (error) {
      console.error(`❌ Erro ao enviar email para ${to}:`, error.message);
      return { success: false, error: error.message };
    }
  }

  // Templates de email
  getTicketCreatedTemplate(data) {
    const { ticket_id, form_assunto, priority, creator_name, notes } = data;
    
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #4CAF50; color: white; padding: 20px; text-align: center; }
          .content { background: #f9f9f9; padding: 20px; border: 1px solid #ddd; }
          .ticket-info { background: white; padding: 15px; margin: 15px 0; border-left: 4px solid #4CAF50; }
          .priority-ALTA { color: #f44336; font-weight: bold; }
          .priority-MEDIA { color: #ff9800; font-weight: bold; }
          .priority-BAIXA { color: #4CAF50; font-weight: bold; }
          .button { display: inline-block; padding: 10px 20px; background: #4CAF50; color: white; text-decoration: none; border-radius: 5px; margin-top: 15px; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🎫 Novo Ticket Criado</h1>
          </div>
          <div class="content">
            <p>Olá,</p>
            <p>Um novo ticket foi criado e atribuído a você.</p>
            
            <div class="ticket-info">
              <p><strong>Ticket #${ticket_id}</strong></p>
              <p><strong>Assunto:</strong> ${form_assunto}</p>
              <p><strong>Prioridade:</strong> <span class="priority-${priority}">${priority}</span></p>
              <p><strong>Criado por:</strong> ${creator_name}</p>
              ${notes ? `<p><strong>Observações:</strong> ${notes}</p>` : ''}
            </div>
            
            <p>Por favor, acesse o sistema para visualizar os detalhes completos.</p>
            
            <a href="${process.env.FRONTEND_URL}/api/tickets/${ticket_id}" class="button">
              Ver Ticket
            </a>
          </div>
          <div class="footer">
            <p>Sistema de Gerenciamento de Tickets</p>
            <p>Esta é uma mensagem automática, não responda este email.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  getTicketAssignedTemplate(data) {
    const { ticket_id, form_assunto, priority, responsible_name } = data;
    
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #2196F3; color: white; padding: 20px; text-align: center; }
          .content { background: #f9f9f9; padding: 20px; border: 1px solid #ddd; }
          .ticket-info { background: white; padding: 15px; margin: 15px 0; border-left: 4px solid #2196F3; }
          .button { display: inline-block; padding: 10px 20px; background: #2196F3; color: white; text-decoration: none; border-radius: 5px; margin-top: 15px; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>👤 Ticket Atribuído</h1>
          </div>
          <div class="content">
            <p>Olá <strong>${responsible_name}</strong>,</p>
            <p>O ticket abaixo foi atribuído a você.</p>
            
            <div class="ticket-info">
              <p><strong>Ticket #${ticket_id}</strong></p>
              <p><strong>Assunto:</strong> ${form_assunto}</p>
              <p><strong>Prioridade:</strong> ${priority}</p>
            </div>
            
            <p>Por favor, revise e comece o atendimento assim que possível.</p>
            
            <a href="${process.env.FRONTEND_URL}/api/tickets/${ticket_id}" class="button">
              Ver Ticket
            </a>
          </div>
          <div class="footer">
            <p>Sistema de Gerenciamento de Tickets</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  getTicketClosedTemplate(data) {
    const { ticket_id, resolution_time_minutes } = data;
    const hours = Math.floor(resolution_time_minutes / 60);
    const minutes = resolution_time_minutes % 60;
    
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #4CAF50; color: white; padding: 20px; text-align: center; }
          .content { background: #f9f9f9; padding: 20px; border: 1px solid #ddd; }
          .ticket-info { background: white; padding: 15px; margin: 15px 0; border-left: 4px solid #4CAF50; }
          .success { color: #4CAF50; font-weight: bold; }
          .button { display: inline-block; padding: 10px 20px; background: #4CAF50; color: white; text-decoration: none; border-radius: 5px; margin-top: 15px; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>Ticket Fechado</h1>
          </div>
          <div class="content">
            <p>Olá,</p>
            <p class="success">Seu ticket foi resolvido e fechado!</p>
            
            <div class="ticket-info">
              <p><strong>Ticket #${ticket_id}</strong></p>
              <p><strong>Status:</strong> FECHADO</p>
              <p><strong>Tempo de resolução:</strong> ${hours}h ${minutes}min</p>
            </div>
            
            <p>Caso precise de mais assistência, você pode abrir um novo ticket.</p>
            
            <a href="${process.env.FRONTEND_URL}/api/tickets/${ticket_id}" class="button">
              Ver Detalhes
            </a>
          </div>
          <div class="footer">
            <p>Sistema de Gerenciamento de Tickets</p>
            <p>Obrigado por usar nosso sistema!</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  getTicketUpdatedTemplate(data) {
    const { ticket_id, changes } = data;
    
    let changesHTML = '<ul>';
    for (const [field, change] of Object.entries(changes)) {
      changesHTML += `<li><strong>${field}:</strong> ${change.old} → ${change.new}</li>`;
    }
    changesHTML += '</ul>';
    
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #FF9800; color: white; padding: 20px; text-align: center; }
          .content { background: #f9f9f9; padding: 20px; border: 1px solid #ddd; }
          .ticket-info { background: white; padding: 15px; margin: 15px 0; border-left: 4px solid #FF9800; }
          .button { display: inline-block; padding: 10px 20px; background: #FF9800; color: white; text-decoration: none; border-radius: 5px; margin-top: 15px; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>🔄 Ticket Atualizado</h1>
          </div>
          <div class="content">
            <p>Olá,</p>
            <p>O ticket #${ticket_id} foi atualizado.</p>
            
            <div class="ticket-info">
              <p><strong>Mudanças:</strong></p>
              ${changesHTML}
            </div>
            
            <a href="${process.env.FRONTEND_URL}/api/tickets/${ticket_id}" class="button">
              Ver Ticket
            </a>
          </div>
          <div class="footer">
            <p>Sistema de Gerenciamento de Tickets</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }

  getTicketReturnedTemplate(data) {
    const { ticket_id, priority } = data;
    
    return `
      <!DOCTYPE html>
      <html>
      <head>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 600px; margin: 0 auto; padding: 20px; }
          .header { background: #9C27B0; color: white; padding: 20px; text-align: center; }
          .content { background: #f9f9f9; padding: 20px; border: 1px solid #ddd; }
          .ticket-info { background: white; padding: 15px; margin: 15px 0; border-left: 4px solid #9C27B0; }
          .button { display: inline-block; padding: 10px 20px; background: #9C27B0; color: white; text-decoration: none; border-radius: 5px; margin-top: 15px; }
          .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>↩️ Ticket Devolvido</h1>
          </div>
          <div class="content">
            <p>Olá,</p>
            <p>O ticket #${ticket_id} foi devolvido para a fila e está disponível novamente.</p>
            
            <div class="ticket-info">
              <p><strong>Ticket #${ticket_id}</strong></p>
              <p><strong>Status:</strong> ABERTO</p>
              <p><strong>Prioridade:</strong> ${priority}</p>
            </div>
            
            <a href="${process.env.FRONTEND_URL}/api/tickets/${ticket_id}" class="button">
              Ver Ticket
            </a>
          </div>
          <div class="footer">
            <p>Sistema de Gerenciamento de Tickets</p>
          </div>
        </div>
      </body>
      </html>
    `;
  }
}//

module.exports = new EmailService();