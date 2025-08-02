# 🎮 Chromatic Engine Quick Start Guide
## Make Games React to Your Voice!

---

## 🎯 Complete Setup for Your First Voice Game

### 📦 Objects You Need

| Object | Type | Behaviors |
|--------|------|-----------|
| **PlayerSprite** | Sprite | Platform |
| **Ground** | Sprite | Solid |
| **ChromaticEngine** | Plugin object | - |
| **Audio** | Audio object | - |
| **UserMedia** | User Media object | - |

> **Note:** Audio & UserMedia can live off-screen — just add them to the layout once. They're invisible helpers!

### 🏗️ Layout Setup
1. Put the **Ground** sprite at the bottom
2. Put the **PlayerSprite** on top of the ground
3. The other objects are invisible - they just need to exist!

---

## 📝 Step 1: Create Your Game Objects

### Player Character
1. Add a **Sprite** object and name it `PlayerSprite`
2. Give it the **Platform** behavior
3. Draw or import a character image

### Ground Platform
1. Add another **Sprite** object and name it `Ground`
2. Give it the **Solid** behavior
3. Make it a long rectangle for the player to stand on
4. Place it at the bottom of your layout
5. Place your PlayerSprite above the Ground

---

## 🔊 Step 2: Add the Audio Objects

1. Add the **Chromatic Engine** object to your project
2. Add the **Audio** object (you need this too!)
3. Add the **User Media** object (this asks for microphone permission)

---

## ⚡ Step 3: Set Up Your Events (Copy This Exactly!)

In your event sheet, add these events in order:

### Event 1: Request Microphone
```
🔵 System: On start of layout
→ UserMedia: Request microphone ("mic")
```

### Event 2: Setup Audio Processing
```
🔵 UserMedia: On media request approved
→ Audio: Add analyser ("mic")    // Default: FFT 512, smoothing 0.1
→ Audio: Add gain ("mic", -100 dB)    // This mutes the echo
```

### Event 3: Update Audio Levels
```
🔵 System: Every tick
→ ChromaticEngine: Set audio level (Audio.AnalyserRMSLevel("mic", 0))
   // We need this because plugins can't read Audio directly
```

### Event 4: Make Player Jump
```
🔵 ChromaticEngine: On audio threshold crossed
→ PlayerSprite: Simulate Platform pressing Jump
```

> **Legend:**
> - 🔵 = Conditions (things that trigger)
> - → = Actions (things that happen)

---

## 🚀 Step 4: Test Your Voice-Controlled Game!

### ⚠️ IMPORTANT: Microphone Permission
When you run the game, your browser will ask for microphone permission. You **MUST** click "Allow" or your game won't hear anything!

### Testing Steps
1. Run your game
2. Click **"Allow"** when the browser asks for microphone access
3. Clap your hands - your character should jump!
4. Try shouting "JUMP!" - it should work too!

---

## 📋 Complete Working Example

Here's exactly what your event sheet should look like for a basic voice-controlled platformer:

### Event Sheet: Main

```
🔵 System: On start of layout
→ UserMedia: Request microphone (Tag "mic")    // Browser will ask - click Allow! ⚠️

🔵 UserMedia: On "mic" media request approved  
→ Audio: Add analyser effect (Tag "mic")    // Default: FFT 512, smoothing 0.1
→ Audio: Add gain effect (Tag "mic", Gain -100 dB)    // Prevents echo

🔵 System: Every tick
→ ChromaticEngine: Set audio level to Audio.AnalyserRMSLevel("mic", 0)
   // The plugin needs fresh volume data each frame

🔵 ChromaticEngine: On audio threshold crossed
→ PlayerSprite: Simulate Platform pressing Jump
```

### ⚠️ REMEMBER
Click "Allow" when your browser asks for microphone permission!

---

## ✨ That's It!

Just **4 events** and your player jumps when you make noise! Press **C** to run Easy Calibrate if it's too sensitive or not sensitive enough.

---

## 🎯 Pro Tip: Easy Calibration

If your game is too sensitive or not sensitive enough:

```
🔵 Keyboard: On key C pressed
→ ChromaticEngine: Easy Calibrate (1 second quiet, 2 seconds loud)
```

This will automatically adjust to your environment!

---

*Happy voice-controlled gaming! 🎮*