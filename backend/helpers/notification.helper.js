import db from '../config/database-sqlite.js';

/**
 * Send notification to all admins
 * @param {string} title - Notification title
 * @param {string} content - Notification content
 * @param {string} type - Notification type
 * @param {string} linkUrl - Optional link URL
 */
export async function notifyAdmins(title, content, type = 'info', linkUrl = null) {
  try {
    // Get all admin users
    const [admins] = await db.query(
      "SELECT id FROM users WHERE role = 'admin' AND is_active = TRUE"
    );

    // Create notification for each admin
    for (const admin of admins) {
      await db.query(
        `INSERT INTO notifications 
         (user_id, notification_type, title, content, link_url, is_read) 
         VALUES (?, ?, ?, ?, ?, 0)`,
        [admin.id, type, title, content, linkUrl]
      );
    }
  } catch (error) {
    console.error('Failed to notify admins:', error);
  }
}

/**
 * Send notification to a specific user
 * @param {number} userId - User ID
 * @param {string} title - Notification title
 * @param {string} content - Notification content
 * @param {string} type - Notification type
 * @param {string} linkUrl - Optional link URL
 */
export async function notifyUser(userId, title, content, type = 'info', linkUrl = null) {
  try {
    await db.query(
      `INSERT INTO notifications 
       (user_id, notification_type, title, content, link_url, is_read) 
       VALUES (?, ?, ?, ?, ?, 0)`,
      [userId, type, title, content, linkUrl]
    );
  } catch (error) {
    console.error('Failed to notify user:', error);
  }
}

/**
 * Check if family group is nearing capacity and notify admins
 * @param {number} groupId - Group ID
 * @param {number} currentCount - Current member count
 * @param {number} maxCount - Maximum member count
 */
export async function checkGroupCapacity(groupId, currentCount, maxCount) {
  try {
    // Calculate percentage
    const percentage = (currentCount / maxCount) * 100;
    
    // If group is 80% full or more, notify admins
    if (percentage >= 80) {
      const [groups] = await db.query(
        'SELECT name, leader_id FROM groups WHERE id = ?',
        [groupId]
      );
      
      if (groups.length > 0) {
        const group = groups[0];
        const severity = percentage >= 90 ? 'warning' : 'info';
        
        await notifyAdmins(
          `Family Group Nearing Capacity`,
          `Group "${group.name}" is ${Math.round(percentage)}% full (${currentCount}/${maxCount} members).`,
          severity,
          `/groups/${groupId}`
        );
        
        // Also notify the group leader
        await notifyUser(
          group.leader_id,
          `Your Group is Nearing Capacity`,
          `Group "${group.name}" is ${Math.round(percentage)}% full (${currentCount}/${maxCount} members).`,
          'info',
          `/groups/${groupId}`
        );
      }
    }
  } catch (error) {
    console.error('Failed to check group capacity:', error);
  }
}