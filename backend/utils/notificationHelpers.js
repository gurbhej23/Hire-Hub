import Notification from "../models/Notification.js";

let emitNotificationToUser = null;

export const setNotificationEmitter = (emitter) => {
  emitNotificationToUser = typeof emitter === "function" ? emitter : null;
};

const emitCreatedNotification = async (notificationDoc) => {
  if (!notificationDoc || !emitNotificationToUser) return;
  try {
    const populated = await notificationDoc.populate("actor", "name profileImage");
    emitNotificationToUser(notificationDoc.recipient.toString(), populated);
  } catch {
    emitNotificationToUser(notificationDoc.recipient.toString(), notificationDoc);
  }
};

export const createNotification = async ({
  recipient,
  actor,
  type,
  message,
  link = "",
  entityId = "",
}) => {
  if (!recipient || !actor) return null;
  if (recipient.toString() === actor.toString()) return null;

  const created = await Notification.create({
    recipient,
    actor,
    type,
    message,
    link,
    entityId,
  });

  await emitCreatedNotification(created);
  return created;
};

export const upsertNotification = async ({
  recipient,
  actor,
  type,
  message,
  link = "",
  entityId = "",
}) => {
  if (!recipient || !actor) return null;
  if (recipient.toString() === actor.toString()) return null;

  const updated = await Notification.findOneAndUpdate(
    {
      recipient,
      actor,
      type,
      entityId,
    },
    {
      message,
      link,
      read: false,
    },
    {
      upsert: true,
      new: true,
      setDefaultsOnInsert: true,
    }
  );

  await emitCreatedNotification(updated);
  return updated;
};

export const deleteNotification = async ({
  recipient,
  actor,
  type,
  entityId = "",
}) => {
  if (!recipient || !actor) return null;

  return Notification.deleteMany({
    recipient,
    actor,
    type,
    entityId,
  });
};
