// src/services/notificationService.js
const { Notification, User } = require('../models');
const emailService = require('./emailService');

class NotificationService {
  async createNotification(data) {
    try {
      const notification = await Notification.create(data);
      console.log(`📝 Notificação criada: ID ${notification.id_notification}`);
      return notification;
    } catch (error) {
      console.error('Erro ao criar notificação:', error);
      throw error;
    }
  }

  async sendNotification(notificationId) {
    try {
      const notification = await Notification.findByPk(notificationId, {
        include: [{ model: User, as: 'recipient' }]
      });

      if (!notification) {
        throw new Error('Notificação não encontrada');
      }

      const result = await emailService.send(
        notification.recipient.email,
        notification.subject,
        notification.content
      );
//
      if (result.success) {
        await notification.update({
          status: 'sent',
          sent_at: new Date()
        });
        console.log(`✅ Notificação ${notificationId} enviada com sucesso`);
      } else {
        await notification.update({
          status: 'failed',
          error_message: result.error,
          retry_count: notification.retry_count + 1
        });
        console.error(`❌ Falha ao enviar notificação ${notificationId}`);
      }

      return result;
    } catch (error) {
      console.error(`Erro ao enviar notificação ${notificationId}:`, error);
      throw error;
    }
  }

  async handleTicketCreated(eventData) {
    console.log('🎫 Processando: ticket.created');

    const { ticket_id, creator_id, creator_email, creator_name, form_assunto, priority, notes } = eventData;

    // Notificar criador (confirmação)
    const notification = await this.createNotification({
      type: 'ticket_created',
      recipient_id: creator_id,
      ticket_id: ticket_id,
      subject: `Ticket #${ticket_id} criado com sucesso`,
      content: emailService.getTicketCreatedTemplate({
        ticket_id,
        form_assunto,
        priority,
        creator_name,
        notes
      }),
      metadata: eventData
    });

    await this.sendNotification(notification.id_notification);
  }

  async handleTicketAssigned(eventData) {
    console.log(' Processando: ticket.assigned');

    const { ticket_id, responsible_id, responsible_email, responsible_name, form_assunto, priority } = eventData;

    // Notificar responsável
    const notification = await this.createNotification({
      type: 'ticket_assigned',
      recipient_id: responsible_id,
      ticket_id: ticket_id,
      subject: `Ticket #${ticket_id} atribuído a você`,
      content: emailService.getTicketAssignedTemplate({
        ticket_id,
        form_assunto,
        priority,
        responsible_name
      }),
      metadata: eventData
    });

    await this.sendNotification(notification.id_notification);
  }

  async handleTicketClosed(eventData) {
    console.log('✅ Processando: ticket.closed');

    const { ticket_id, creator_id, resolution_time_minutes } = eventData;

    // Notificar criador
    const notification = await this.createNotification({
      type: 'ticket_closed',
      recipient_id: creator_id,
      ticket_id: ticket_id,
      subject: `Ticket #${ticket_id} foi fechado`,
      content: emailService.getTicketClosedTemplate({
        ticket_id,
        resolution_time_minutes
      }),
      metadata: eventData
    });

    await this.sendNotification(notification.id_notification);
  }

  async handleTicketUpdated(eventData) {
    console.log('🔄 Processando: ticket.updated');

    const { ticket_id, changes } = eventData;

    // Buscar ticket para pegar criador e responsável

    console.log(`Ticket ${ticket_id} atualizado. Mudanças:`, changes);
    
    
  }

  async handleTicketReturned(eventData) {
    console.log('↩️ Processando: ticket.returned');

    const { ticket_id, creator_id, priority } = eventData;

    // Notificar criador que ticket foi devolvido
    const notification = await this.createNotification({
      type: 'ticket_returned',
      recipient_id: creator_id,
      ticket_id: ticket_id,
      subject: `Ticket #${ticket_id} devolvido para fila`,
      content: emailService.getTicketReturnedTemplate({
        ticket_id,
        priority
      }),
      metadata: eventData
    });

    await this.sendNotification(notification.id_notification);
  }
}

module.exports = new NotificationService();