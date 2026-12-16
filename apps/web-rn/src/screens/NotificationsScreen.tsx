import React, { useEffect, useState } from 'react';
import { useNotificationStore } from '@benchrs/core';
import Card from '../components/Card';
import Button from '../components/Button';

export default function NotificationsScreen() {
  const { notifications, fetchNotifications, markAsRead, deleteNotification } =
    useNotificationStore();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    try {
      setLoading(false);
      await fetchNotifications();
    } catch (error) {
      console.error('Error loading notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'team_invite':
        return '👥';
      case 'event_update':
        return '📅';
      case 'member_joined':
        return '✅';
      case 'message':
        return '💬';
      default:
        return '📢';
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Notifications</h1>
        {unreadCount > 0 && (
          <div className="inline-block bg-red-100 text-red-700 px-3 py-1 rounded-full text-sm font-semibold">
            {unreadCount} new
          </div>
        )}
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        </div>
      ) : notifications.length === 0 ? (
        <Card className="p-12 text-center">
          <div className="text-4xl mb-4">🔔</div>
          <p className="text-gray-600 text-lg">No notifications yet</p>
          <p className="text-gray-500">
            You will receive notifications for team invites, event updates, and more
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {notifications.map((notification) => (
            <Card
              key={notification.id}
              className={`p-4 flex items-start justify-between ${
                !notification.read ? 'bg-blue-50 border-l-4 border-blue-500' : ''
              }`}
            >
              <div className="flex items-start gap-4 flex-1">
                <span className="text-2xl">
                  {getNotificationIcon(notification.type)}
                </span>
                <div className="flex-1">
                  <p
                    className={`font-semibold ${
                      !notification.read ? 'text-gray-900' : 'text-gray-700'
                    }`}
                  >
                    {notification.title}
                  </p>
                  <p className="text-gray-600 text-sm mt-1">
                    {notification.message}
                  </p>
                  <p className="text-gray-400 text-xs mt-2">
                    {new Date(notification.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
              <button
                onClick={() => deleteNotification(notification.id)}
                className="text-gray-400 hover:text-gray-600 ml-4 text-xl"
              >
                ✕
              </button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
