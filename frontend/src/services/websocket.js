import SockJS from 'sockjs-client'
import { Stomp } from '@stomp/stompjs'

class WebSocketService {
  constructor() {
    this.stompClient = null
    this.connected = false
    this.subscriptions = new Map()
    this.reconnectAttempts = 0
    this.maxReconnectAttempts = 5
    this.reconnectDelay = 1000
  }

  connect() {
    return new Promise((resolve, reject) => {
      try {
        console.log('Attempting to connect to WebSocket...')
        const socket = new SockJS('/ws')
        this.stompClient = Stomp.over(socket)
        
        // Configure STOMP client
        this.stompClient.reconnect_delay = this.reconnectDelay
        this.stompClient.debug = (str) => {
          console.log('STOMP Debug:', str)
        }
        
        this.stompClient.connect(
          {},
          (frame) => {
            console.log('Connected to WebSocket:', frame)
            this.connected = true
            this.reconnectAttempts = 0
            resolve(frame)
          },
          (error) => {
            console.error('WebSocket connection error:', error)
            this.connected = false
            
            // Attempt to reconnect
            if (this.reconnectAttempts < this.maxReconnectAttempts) {
              this.reconnectAttempts++
              console.log(`Reconnection attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts}`)
              setTimeout(() => {
                this.connect().then(resolve).catch(reject)
              }, this.reconnectDelay * this.reconnectAttempts)
            } else {
              reject(error)
            }
          }
        )
      } catch (error) {
        console.error('Failed to create WebSocket connection:', error)
        reject(error)
      }
    })
  }

  disconnect() {
    if (this.stompClient) {
      this.stompClient.disconnect()
      this.connected = false
      this.subscriptions.clear()
      this.reconnectAttempts = 0
    }
  }

  subscribe(destination, callback) {
    if (!this.connected || !this.stompClient) {
      console.error('WebSocket not connected')
      return null
    }

    try {
      const subscription = this.stompClient.subscribe(destination, (message) => {
        try {
          const data = JSON.parse(message.body)
          callback(data)
        } catch (error) {
          console.error('Error parsing WebSocket message:', error)
          callback(message.body)
        }
      })

      this.subscriptions.set(destination, subscription)
      return subscription
    } catch (error) {
      console.error('Error subscribing to destination:', destination, error)
      return null
    }
  }

  unsubscribe(destination) {
    const subscription = this.subscriptions.get(destination)
    if (subscription) {
      try {
        subscription.unsubscribe()
        this.subscriptions.delete(destination)
      } catch (error) {
        console.error('Error unsubscribing from destination:', destination, error)
      }
    }
  }

  send(destination, message) {
    if (!this.connected || !this.stompClient) {
      console.error('WebSocket not connected')
      return false
    }

    try {
      console.log('Sending WebSocket message:', { destination, message })
      this.stompClient.send(destination, {}, JSON.stringify(message))
      console.log('WebSocket message sent successfully')
      return true
    } catch (error) {
      console.error('Error sending WebSocket message:', error)
      return false
    }
  }

  // Subscribe to auction updates
  subscribeToAuctionUpdates(callback) {
    console.log('Subscribing to auction updates');
    return this.subscribe('/topic/auction-update', callback)
  }

  // Subscribe to specific auction updates
  subscribeToAuction(playerId, callback) {
    console.log('Subscribing to auction for player:', playerId);
    return this.subscribe(`/topic/auction/${playerId}`, callback)
  }

  // Subscribe to auction countdown
  subscribeToAuctionCountdown(callback) {
    console.log('Subscribing to auction countdown');
    return this.subscribe('/topic/auction-countdown', callback)
  }

  // Subscribe to auction start
  subscribeToAuctionStart(callback) {
    console.log('Subscribing to auction start');
    return this.subscribe('/topic/auction-start', callback)
  }

  // Subscribe to auction stop
  subscribeToAuctionStop(callback) {
    console.log('Subscribing to auction stop');
    return this.subscribe('/topic/auction-stop', callback)
  }

  // Subscribe to auction reset
  subscribeToAuctionReset(callback) {
    console.log('Subscribing to auction reset');
    return this.subscribe('/topic/auction-reset', callback)
  }

  // Subscribe to auction results
  subscribeToAuctionResults(callback) {
    console.log('Subscribing to auction results');
    return this.subscribe('/topic/auction-result', callback)
  }

  // Subscribe to active auctions
  subscribeToActiveAuctions(callback) {
    console.log('Subscribing to active auctions');
    return this.subscribe('/topic/active-auctions', callback)
  }

  subscribeToLiveAuctionUpdates(callback) {
    return this.subscribe('/topic/live-auction-updates', callback)
  }

  subscribeToNewBids(callback) {
    return this.subscribe('/topic/new-bids', callback)
  }

  // Subscribe to errors
  subscribeToErrors(callback) {
    console.log('Subscribing to errors');
    return this.subscribe('/topic/errors', callback)
  }

  // Subscribe to personal bid responses
  subscribeToBidResponse(userId, callback) {
    console.log('Subscribing to bid response for user:', userId);
    return this.subscribe(`/user/${userId}/queue/bid-response`, callback)
  }

  // Send bid
  sendBid(bidData) {
    return this.send('/app/auction/bid', bidData)
  }

  // Start auction
  startAuction(playerId) {
    console.log('Sending start auction for playerId:', playerId)
    return this.send('/app/auction/start', { playerId: playerId })
  }

  // Stop auction
  stopAuction(playerId) {
    console.log('Sending stop auction for playerId:', playerId)
    return this.send('/app/auction/stop', { playerId: playerId })
  }
  
  // Reset timer
  resetTimer(playerId) {
    console.log('Sending reset timer for playerId:', playerId)
    return this.send('/app/auction/reset-timer', { playerId: playerId })
  }
  
  // Get active auctions
  getActiveAuctions() {
    return this.send('/app/auction/active', {})
  }

  isConnected() {
    return this.connected
  }

  // Reconnect method
  async reconnect() {
    this.disconnect()
    this.reconnectAttempts = 0
    return this.connect()
  }
}

// Create singleton instance
const webSocketService = new WebSocketService()
export default webSocketService