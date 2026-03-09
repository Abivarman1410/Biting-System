import { useEffect, useState } from 'react';
import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

export const useSocket = (roomId) => {
    const [messages, setMessages] = useState([]);
    const [stompClient, setStompClient] = useState(null);
    const [connected, setConnected] = useState(false);

    useEffect(() => {
        if (!roomId) return;

        const socket = new SockJS('http://localhost:8080/ws');
        const client = new Client({
            webSocketFactory: () => socket,
            debug: function (str) {
                console.log("STOMP: " + str);
            },
            reconnectDelay: 5000,
            heartbeatIncoming: 4000,
            heartbeatOutgoing: 4000,
        });

        client.onConnect = function (frame) {
            setConnected(true);
            client.subscribe(`/topic/room/${roomId}`, function (msg) {
                if (msg.body) {
                    const body = JSON.parse(msg.body);
                    setMessages(prev => [...prev, body]);
                }
            });

            client.subscribe(`/topic/chat/${roomId}`, function (msg) {
                if (msg.body) {
                    const body = JSON.parse(msg.body);
                    if (window.onChatMessage) {
                        window.onChatMessage(body);
                    }
                }
            });
        };

        client.onStompError = function (frame) {
            console.error('Broker reported error: ' + frame.headers['message']);
            console.error('Additional details: ' + frame.body);
        };

        client.activate();
        setStompClient(client);

        return () => {
            if (client.active) {
                client.deactivate();
            }
        };
    }, [roomId]);

    const sendBid = (userId, newBidAmount) => {
        if (stompClient && stompClient.connected) {
            stompClient.publish({
                destination: `/app/bid`,
                body: JSON.stringify({ userId, roomId })
            });
        }
    };

    return { messages, connected, sendBid };
};
