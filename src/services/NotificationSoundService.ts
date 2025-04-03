class NotificationSoundService {
  private static instance: NotificationSoundService;
  private enabled: boolean = localStorage.getItem('notification-sound-enabled') === 'true';
  private audioContext: AudioContext | null = null;

  private constructor() {
    if (typeof window !== 'undefined') {
      try {
        // Use a constructor type to avoid the any type
        type AudioContextConstructor = { new (): AudioContext };
        const AudioContextClass: AudioContextConstructor = 
          window.AudioContext || (window as unknown as { webkitAudioContext: AudioContextConstructor }).webkitAudioContext;
        this.audioContext = new AudioContextClass();
      } catch (error) {
        console.error('Web Audio API not supported:', error);
      }
    }
  }

  public static getInstance(): NotificationSoundService {
    if (!NotificationSoundService.instance) {
      NotificationSoundService.instance = new NotificationSoundService();
    }
    return NotificationSoundService.instance;
  }

  public async play(): Promise<void> {
    if (!this.enabled || !this.audioContext) {
      console.log('Sound disabled or Web Audio not supported');
      return;
    }

    try {
      // Create an oscillator (beep sound)
      const oscillator = this.audioContext.createOscillator();
      const gainNode = this.audioContext.createGain();

      // Configure the beep sound
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime); // frequency in hertz
      
      // Configure volume envelope
      gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
      gainNode.gain.linearRampToValueAtTime(0.1, this.audioContext.currentTime + 0.01);
      gainNode.gain.linearRampToValueAtTime(0, this.audioContext.currentTime + 0.2);

      // Connect the nodes
      oscillator.connect(gainNode);
      gainNode.connect(this.audioContext.destination);

      // Play the sound
      oscillator.start();
      oscillator.stop(this.audioContext.currentTime + 0.2);

      // Clean up
      return new Promise((resolve) => {
        setTimeout(() => {
          oscillator.disconnect();
          gainNode.disconnect();
          resolve();
        }, 300);
      });
    } catch (error) {
      console.error('Error playing notification sound:', error);
      // Try to reinitialize audio context on error
      if (this.audioContext?.state === 'suspended') {
        await this.audioContext.resume();
      }
    }
  }

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    localStorage.setItem('notification-sound-enabled', enabled.toString());
    if (enabled && this.audioContext?.state === 'suspended') {
      this.audioContext.resume().catch(console.error);
    }
  }

  public isEnabled(): boolean {
    return this.enabled;
  }
}

export const notificationSound = NotificationSoundService.getInstance(); 