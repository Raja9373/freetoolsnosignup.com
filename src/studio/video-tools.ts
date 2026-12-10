import type { StudioTool } from './toolsCatalog';
export const VIDEO_TOOLS: StudioTool[] = [
  {
    "slug": "video-to-gif",
    "studio": "gif",
    "name": "Video to GIF",
    "hiName": "वीडियो से जीआईएफ",
    "shortDesc": "Convert any video clip into a smooth looping animated GIF.",
    "hiShortDesc": "किसी भी वीडियो क्लिप को एनिमेटेड जीआईएफ में बदलें।",
    "icon": "Film",
    "inputMode": "file",
    "accept": "video/*",
    "keywords": [
      "convert",
      "clip",
      "animated",
      "gif"
    ]
  },
  {
    "slug": "gif-maker",
    "studio": "gif",
    "name": "GIF Maker",
    "hiName": "जीआईएफ निर्माता",
    "shortDesc": "Combine multiple images into a custom animated GIF.",
    "hiShortDesc": "कई तस्वीरों को मिलाकर एनिमेटेड जीआईएफ बनाएँ।",
    "icon": "Sparkles",
    "inputMode": "files",
    "accept": "image/*",
    "multiple": true,
    "keywords": [
      "images",
      "slideshow",
      "create",
      "animate"
    ]
  },
  {
    "slug": "gif-editor",
    "studio": "gif",
    "name": "GIF Editor",
    "hiName": "जीआईएफ संपादक",
    "shortDesc": "Adjust brightness, contrast, filters, and frame timing on a GIF.",
    "hiShortDesc": "जीआईएफ की चमक, रंग और गति में बदलाव करें।",
    "icon": "SlidersHorizontal",
    "inputMode": "file",
    "accept": "image/gif,image/*",
    "keywords": [
      "filter",
      "color",
      "edit",
      "frames"
    ]
  },
  {
    "slug": "gif-crop",
    "studio": "gif",
    "name": "GIF Crop",
    "hiName": "जीआईएफ क्रॉप करें",
    "shortDesc": "Crop animated GIFs to square, widescreen, or custom bounds.",
    "hiShortDesc": "जीआईएफ को मनचाहे आकार में काटें।",
    "icon": "Crop",
    "inputMode": "file",
    "accept": "image/gif,image/*",
    "keywords": [
      "trim",
      "cut",
      "aspect",
      "square"
    ]
  },
  {
    "slug": "gif-resize",
    "studio": "gif",
    "name": "GIF Resize",
    "hiName": "जीआईएफ आकार बदलें",
    "shortDesc": "Scale GIF width and height cleanly without distortion.",
    "hiShortDesc": "जीआईएफ की चौड़ाई और ऊँचाई बदलें।",
    "icon": "Maximize2",
    "inputMode": "file",
    "accept": "image/gif,image/*",
    "keywords": [
      "scale",
      "dimensions",
      "width",
      "height"
    ]
  },
  {
    "slug": "gif-compress",
    "studio": "gif",
    "name": "GIF Compress",
    "hiName": "जीआईएफ छोटा करें",
    "shortDesc": "Shrink GIF file size by optimizing dimensions and frame cadence.",
    "hiShortDesc": "जीआईएफ फ़ाइल का आकार तेज़ी से छोटा करें।",
    "icon": "Minimize2",
    "inputMode": "file",
    "accept": "image/gif,image/*",
    "keywords": [
      "optimize",
      "shrink",
      "smaller",
      "size"
    ]
  },
  {
    "slug": "gif-to-mp4",
    "studio": "gif",
    "name": "GIF to MP4",
    "hiName": "जीआईएफ से वीडियो",
    "shortDesc": "Convert animated GIFs into smooth shareable video files.",
    "hiShortDesc": "जीआईएफ को हल्की वीडियो फ़ाइल में बदलें।",
    "icon": "Clapperboard",
    "inputMode": "file",
    "accept": "image/gif,image/*",
    "keywords": [
      "video",
      "mp4",
      "webm",
      "convert"
    ]
  },
  {
    "slug": "mp4-to-gif",
    "studio": "gif",
    "name": "MP4 to GIF",
    "hiName": "एमपी4 से जीआईएफ",
    "shortDesc": "Turn MP4 video clips into lightweight animated GIFs.",
    "hiShortDesc": "एमपी4 वीडियो को तेज़ी से जीआईएफ में बदलें।",
    "icon": "Repeat",
    "inputMode": "file",
    "accept": "video/mp4,video/*",
    "keywords": [
      "mp4",
      "gif",
      "clip",
      "loop"
    ]
  },
  {
    "slug": "video-trimmer",
    "studio": "gif",
    "name": "Video Trimmer",
    "hiName": "वीडियो काटें",
    "shortDesc": "Cut exact start and end timestamps from any video file.",
    "hiShortDesc": "वीडियो का सही हिस्सा चुनकर काटें।",
    "icon": "Scissors",
    "inputMode": "file",
    "accept": "video/*",
    "keywords": [
      "cut",
      "clip",
      "trim",
      "shorten"
    ]
  },
  {
    "slug": "video-compressor",
    "studio": "gif",
    "name": "Video Compressor",
    "hiName": "वीडियो छोटा करें",
    "shortDesc": "Compress video resolution and bitrate for faster sharing.",
    "hiShortDesc": "आसान शेयरिंग के लिए वीडियो का आकार कम करें।",
    "icon": "Shrink",
    "inputMode": "file",
    "accept": "video/*",
    "keywords": [
      "reduce",
      "bitrate",
      "smaller",
      "video"
    ]
  },
  {
    "slug": "video-to-mp3",
    "studio": "gif",
    "name": "Video to MP3",
    "hiName": "वीडियो से ऑडियो",
    "shortDesc": "Extract the audio track from any video file cleanly.",
    "hiShortDesc": "किसी भी वीडियो से आवाज़ अलग निकालें।",
    "icon": "Music",
    "inputMode": "file",
    "accept": "video/*,audio/*",
    "keywords": [
      "audio",
      "extract",
      "sound",
      "mp3",
      "wav"
    ]
  },
  {
    "slug": "meme-generator",
    "studio": "gif",
    "name": "Meme Generator",
    "hiName": "मीम निर्माता",
    "shortDesc": "Add bold top and bottom captions to any image or GIF.",
    "hiShortDesc": "तस्वीर या जीआईएफ पर मज़ेदार मीम लिखें।",
    "icon": "Smile",
    "inputMode": "file",
    "accept": "image/*",
    "keywords": [
      "caption",
      "funny",
      "meme",
      "text"
    ]
  },
  {
    "slug": "add-text-to-gif",
    "studio": "gif",
    "name": "Add Text to GIF",
    "hiName": "जीआईएफ पर टेक्स्ट जोड़ें",
    "shortDesc": "Overlay styled captions directly onto animated GIF frames.",
    "hiShortDesc": "चलते हुए जीआईएफ पर अपना संदेश लिखें।",
    "icon": "Type",
    "inputMode": "file",
    "accept": "image/gif,image/*",
    "keywords": [
      "caption",
      "label",
      "overlay",
      "text"
    ]
  },
  {
    "slug": "gif-reverser",
    "studio": "gif",
    "name": "GIF Reverser",
    "hiName": "जीआईएफ उल्टा चलाएँ",
    "shortDesc": "Play animated GIF frames backward or in boomerang loop.",
    "hiShortDesc": "जीआईएफ को उल्टी दिशा में चलाएँ।",
    "icon": "Rewind",
    "inputMode": "file",
    "accept": "image/gif,image/*",
    "keywords": [
      "backward",
      "boomerang",
      "reverse",
      "loop"
    ]
  },
  {
    "slug": "gif-speed-changer",
    "studio": "gif",
    "name": "GIF Speed Changer",
    "hiName": "जीआईएफ गति बदलें",
    "shortDesc": "Speed up or slow down GIF playback from 0.25x to 3x.",
    "hiShortDesc": "जीआईएफ की चाल तेज़ या धीमी करें।",
    "icon": "FastForward",
    "inputMode": "file",
    "accept": "image/gif,image/*",
    "keywords": [
      "fast",
      "slow",
      "fps",
      "speed"
    ]
  },
  {
    "slug": "video-rotator",
    "studio": "gif",
    "name": "Video Rotator",
    "hiName": "वीडियो घुमाएँ",
    "shortDesc": "Rotate sideways videos by 90, 180, or 270 degrees.",
    "hiShortDesc": "टेढ़े वीडियो को सही दिशा में घुमाएँ।",
    "icon": "RotateCw",
    "inputMode": "file",
    "accept": "video/*",
    "keywords": [
      "rotate",
      "flip",
      "orientation",
      "angle"
    ]
  },
  {
    "slug": "video-merger",
    "studio": "gif",
    "name": "Video Merger",
    "hiName": "वीडियो जोड़ें",
    "shortDesc": "Join two or more video clips back-to-back into one video.",
    "hiShortDesc": "कई वीडियो क्लिप को जोड़कर एक वीडियो बनाएँ।",
    "icon": "Combine",
    "inputMode": "files",
    "accept": "video/*",
    "multiple": true,
    "keywords": [
      "join",
      "concat",
      "combine",
      "clips"
    ]
  },
  {
    "slug": "video-to-webp",
    "studio": "gif",
    "name": "Video to WebP",
    "hiName": "वीडियो से वेबपी",
    "shortDesc": "Capture crisp WebP frames or thumbnail sheet from a video.",
    "hiShortDesc": "वीडियो से साफ़ वेबपी तस्वीर निकालें।",
    "icon": "Image",
    "inputMode": "file",
    "accept": "video/*",
    "keywords": [
      "webp",
      "frame",
      "snapshot",
      "convert"
    ]
  },
  {
    "slug": "webp-to-gif",
    "studio": "gif",
    "name": "WebP to GIF",
    "hiName": "वेबपी से जीआईएफ",
    "shortDesc": "Convert static or animated WebP images into universal GIFs.",
    "hiShortDesc": "वेबपी तस्वीर को जीआईएफ में बदलें।",
    "icon": "ArrowRightLeft",
    "inputMode": "file",
    "accept": "image/webp,image/*",
    "keywords": [
      "webp",
      "gif",
      "convert",
      "animated"
    ]
  },
  {
    "slug": "screen-recorder",
    "studio": "gif",
    "name": "Screen Recorder",
    "hiName": "स्क्रीन रिकॉर्डर",
    "shortDesc": "Record your screen, window, or tab with optional audio.",
    "hiShortDesc": "अपने कंप्यूटर की स्क्रीन सीधे ब्राउज़र से रिकॉर्ड करें।",
    "icon": "Monitor",
    "inputMode": "recorder",
    "keywords": [
      "capture",
      "record",
      "desktop",
      "screen"
    ]
  },
  {
    "slug": "background-remover",
    "studio": "gif",
    "name": "Background Remover",
    "hiName": "बैकग्राउंड रिमूवर",
    "shortDesc": "Remove photo backgrounds in your browser, preview on colors, and download PNG.",
    "hiShortDesc": "बिना अपलोड फोटो का बैकग्राउंड हटाएँ और ट्रांसपेरेंट PNG डाउनलोड करें।",
    "icon": "Eraser",
    "inputMode": "file",
    "accept": "image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp",
    "keywords": [
      "remove background",
      "transparent png",
      "cutout",
      "segmentation"
    ]
  },
  {
    "slug": "image-upscaler",
    "studio": "gif",
    "name": "Image Upscaler",
    "hiName": "इमेज अपस्केलर 2x",
    "shortDesc": "Upscale JPG/PNG images 2x with canvas sharpening and compare via Before/After slider.",
    "hiShortDesc": "तस्वीर को 2x बड़ा और साफ़ करें तथा पहले/बाद स्लाइडर से तुलना देखें।",
    "icon": "ZoomIn",
    "inputMode": "file",
    "accept": "image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp",
    "keywords": [
      "upscale image",
      "2x sharpen",
      "enhance resolution",
      "before after"
    ]
  },
  {
    "slug": "ai-profile-picture-maker",
    "studio": "gif",
    "name": "AI Profile Picture Maker",
    "hiName": "प्रोफाइल पिक्चर मेकर",
    "shortDesc": "Turn portraits into Cartoon, Sketch, Oil Painting, B&W, Neon, or Vintage avatars.",
    "hiShortDesc": "कार्टून, स्केच, ऑयल पेंटिंग, नियॉन और विंटेज स्टाइल में प्रोफाइल फोटो बनाएँ।",
    "icon": "UserCheck",
    "inputMode": "file",
    "accept": "image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp",
    "keywords": [
      "profile picture",
      "avatar maker",
      "cartoon photo",
      "sketch filter",
      "neon portrait"
    ]
  },
  {
    "slug": "gif-splitter",
    "studio": "gif",
    "name": "GIF Frame Splitter",
    "hiName": "जीआईएफ फ्रेम अलग करें",
    "shortDesc": "Extract every frame from an animated GIF into crisp PNG images (ZIP).",
    "hiShortDesc": "एनिमेटेड जीआईएफ के हर फ्रेम को अलग PNG तस्वीरों (ZIP) में निकालें।",
    "icon": "Layers",
    "inputMode": "file",
    "accept": "image/gif,image/webp,image/*",
    "keywords": [
      "gif splitter",
      "extract frames",
      "gif frames",
      "png zip"
    ]
  },
  {
    "slug": "gif-loop-counter",
    "studio": "gif",
    "name": "GIF Loop Counter",
    "hiName": "जीआईएफ लूप सेट करें",
    "shortDesc": "Control exact GIF loop repetitions (1x, 3x, 5x, 10x, or infinite).",
    "hiShortDesc": "जीआईएफ कितनी बार दोहराया जाए (1x, 3x, 5x या अनंत), यह तय करें।",
    "icon": "Repeat",
    "inputMode": "file",
    "accept": "image/gif,image/*",
    "keywords": [
      "gif loop",
      "repeat count",
      "stop loop",
      "infinite gif"
    ]
  },
  {
    "slug": "gif-rotate",
    "studio": "gif",
    "name": "GIF Rotate",
    "hiName": "जीआईएफ घुमाएँ",
    "shortDesc": "Rotate animated GIF frames 90°, 180°, or 270° in your browser.",
    "hiShortDesc": "चलते हुए जीआईएफ को 90°, 180° या 270° पर घुमाएँ।",
    "icon": "RotateCw",
    "inputMode": "file",
    "accept": "image/gif,image/*",
    "keywords": [
      "rotate gif",
      "90 degrees",
      "orientation",
      "turn gif"
    ]
  },
  {
    "slug": "gif-flip",
    "studio": "gif",
    "name": "GIF Flip & Mirror",
    "hiName": "जीआईएफ पलटें",
    "shortDesc": "Flip animated GIFs horizontally (mirror) or vertically frame by frame.",
    "hiShortDesc": "जीआईएफ को क्षैतिज (मिरर) या लंबवत दिशा में तुरंत पलटें।",
    "icon": "FlipHorizontal2",
    "inputMode": "file",
    "accept": "image/gif,image/*",
    "keywords": [
      "flip gif",
      "mirror gif",
      "horizontal flip",
      "vertical flip"
    ]
  },
  {
    "slug": "gif-to-png",
    "studio": "gif",
    "name": "GIF to PNG",
    "hiName": "जीआईएफ से पीएनजी",
    "shortDesc": "Convert GIF frames into lossless transparent-ready PNG images.",
    "hiShortDesc": "जीआईएफ फ्रेम्स को उच्च गुणवत्ता वाली PNG तस्वीरों में बदलें।",
    "icon": "FileImage",
    "inputMode": "file",
    "accept": "image/gif,image/*",
    "keywords": [
      "gif to png",
      "extract png",
      "lossless",
      "convert gif"
    ]
  },
  {
    "slug": "gif-to-jpg",
    "studio": "gif",
    "name": "GIF to JPG",
    "hiName": "जीआईएफ से जेपीजी",
    "shortDesc": "Convert animated or static GIF frames into lightweight JPG files.",
    "hiShortDesc": "जीआईएफ फ्रेम्स को हल्की JPG तस्वीरों में बदलें।",
    "icon": "Images",
    "inputMode": "file",
    "accept": "image/gif,image/*",
    "keywords": [
      "gif to jpg",
      "jpeg",
      "convert gif",
      "images"
    ]
  },
  {
    "slug": "gif-boomerang",
    "studio": "gif",
    "name": "GIF Boomerang Maker",
    "hiName": "जीआईएफ बूमरैंग मेकर",
    "shortDesc": "Turn any video clip or GIF into a smooth forward-and-back boomerang loop.",
    "hiShortDesc": "वीडियो या जीआईएफ से आगे-पीछे चलने वाला बूमरैंग लूप बनाएँ।",
    "icon": "Sparkles",
    "inputMode": "file",
    "accept": "image/gif,image/webp,video/*,image/*",
    "keywords": [
      "boomerang",
      "bounce gif",
      "reverse loop",
      "instagram boomerang"
    ]
  },
  {
    "slug": "video-speed-changer",
    "studio": "gif",
    "name": "Video Speed Changer",
    "hiName": "वीडियो गति बदलें",
    "shortDesc": "Speed up or create slow-motion video clips from 0.25x to 3x in browser.",
    "hiShortDesc": "वीडियो की स्पीड 0.25x से 3x तक तेज़ या धीमी करें।",
    "icon": "FastForward",
    "inputMode": "file",
    "accept": "video/*",
    "keywords": [
      "video speed",
      "slow motion",
      "timelapse",
      "fast forward"
    ]
  },
  {
    "slug": "video-to-jpg",
    "studio": "gif",
    "name": "Video to JPG",
    "hiName": "वीडियो से जेपीजी",
    "shortDesc": "Capture a high-resolution JPG snapshot frame at any video timestamp.",
    "hiShortDesc": "वीडियो के किसी भी सेकंड से साफ़ JPG तस्वीर तुरंत निकालें।",
    "icon": "Camera",
    "inputMode": "file",
    "accept": "video/*",
    "keywords": [
      "video frame",
      "thumbnail",
      "video to jpg",
      "screenshot"
    ]
  },
  {
    "slug": "video-mute",
    "studio": "gif",
    "name": "Mute Video",
    "hiName": "वीडियो आवाज़ हटाएँ",
    "shortDesc": "Remove background audio cleanly from any video clip in your browser.",
    "hiShortDesc": "किसी भी वीडियो क्लिप से आवाज़/ऑडियो ट्रैक तुरंत हटाएँ।",
    "icon": "VolumeX",
    "inputMode": "file",
    "accept": "video/*",
    "keywords": [
      "mute video",
      "remove audio",
      "silent video",
      "strip sound"
    ]
  },
  {
    "slug": "video-cropper",
    "studio": "gif",
    "name": "Video Cropper",
    "hiName": "वीडियो क्रॉप करें",
    "shortDesc": "Crop videos to 1:1 Square, 16:9 Widescreen, or 9:16 Vertical Reels.",
    "hiShortDesc": "वीडियो को 1:1, 16:9 या 9:16 रील्स आकार में तुरंत क्रॉप करें।",
    "icon": "Crop",
    "inputMode": "file",
    "accept": "video/*",
    "keywords": [
      "crop video",
      "aspect ratio",
      "9:16 reels",
      "square video"
    ]
  },
  {
    "slug": "audio-cutter",
    "studio": "gif",
    "name": "Audio Cutter",
    "hiName": "ऑडियो कटर",
    "shortDesc": "Trim start and end timestamps from MP3, WAV, or video audio tracks.",
    "hiShortDesc": "MP3 या WAV ऑडियो क्लिप को मनचाहे सेकंड से काटें और सेव करें।",
    "icon": "Scissors",
    "inputMode": "file",
    "accept": "audio/*,video/*",
    "keywords": [
      "audio trimmer",
      "cut mp3",
      "ringtone maker",
      "trim wav"
    ]
  },
  {
    "slug": "add-subtitles-to-video",
    "studio": "gif",
    "name": "Add Subtitles to Video",
    "hiName": "वीडियो में उपशीर्षक जोड़ें",
    "shortDesc": "Add manual subtitles with timestamps or upload .SRT files onto video online free.",
    "hiShortDesc": "वीडियो पर टाइमस्टैम्प के साथ मैनुअल उपशीर्षक या .SRT फ़ाइल जोड़ें।",
    "icon": "Subtitles",
    "inputMode": "file",
    "accept": "video/*,.mp4,.webm,.mov",
    "keywords": [
      "add subtitles to video",
      "captions to video",
      "srt editor"
    ]
  },
  {
    "slug": "auto-subtitle-generator",
    "studio": "gif",
    "name": "Auto Subtitle Generator",
    "hiName": "ऑटो उपशीर्षक जेनरेटर",
    "shortDesc": "Transcribe speech from video or audio using Web Speech API into editable timestamps and SRT.",
    "hiShortDesc": "वेब स्पीच एपीआई का उपयोग करके वीडियो/ऑडियो से भाषण को संपादन योग्य SRT में बदलें।",
    "icon": "Mic",
    "inputMode": "file",
    "accept": "video/*,audio/*,.mp4,.webm,.mp3,.wav",
    "keywords": [
      "auto subtitle generator",
      "speech to text srt",
      "transcribe video"
    ]
  },
  {
    "slug": "slideshow-maker",
    "studio": "gif",
    "name": "Slideshow Maker",
    "hiName": "स्लाइडशो मेकर",
    "shortDesc": "Turn 5-20 photos into a smooth MP4 slideshow with custom music, transitions, and photo duration.",
    "hiShortDesc": "कस्टम संगीत और ट्रांज़िशन के साथ 5-20 फ़ोटो को MP4 स्लाइडशो में बदलें।",
    "icon": "Film",
    "inputMode": "files",
    "multiple": true,
    "accept": "image/*,.jpg,.jpeg,.png,.webp",
    "keywords": [
      "slideshow maker",
      "photos to video",
      "photo video maker"
    ]
  },
  {
    "slug": "loop-video",
    "studio": "gif",
    "name": "Loop Video",
    "hiName": "लूप वीडियो",
    "shortDesc": "Loop any MP4 or video clip 2x, 3x, 6x, or infinitely right in your browser.",
    "hiShortDesc": "अपने ब्राउज़र में किसी भी वीडियो क्लिप को 2x, 3x या अनन्त बार लूप करें।",
    "icon": "Repeat",
    "inputMode": "file",
    "accept": "video/*,.mp4,.webm,.mov",
    "keywords": [
      "loop video",
      "repeat video",
      "infinite loop mp4"
    ]
  },
  {
    "slug": "add-text-to-video",
    "studio": "gif",
    "name": "Add Text to Video",
    "hiName": "वीडियो में टेक्स्ट जोड़ें",
    "shortDesc": "Overlay custom text boxes, fonts, colors, and timestamps onto video online free.",
    "hiShortDesc": "मुफ़्त में ऑनलाइन वीडियो पर कस्टम टेक्स्ट, फ़ॉन्ट, रंग और टाइमस्टैम्प ओवरले करें।",
    "icon": "Type",
    "inputMode": "file",
    "accept": "video/*,.mp4,.webm,.mov",
    "keywords": [
      "add text to video",
      "watermark video",
      "overlay text"
    ]
  },
  {
    "slug": "video-translator",
    "studio": "gif",
    "name": "Video Translator",
    "hiName": "वीडियो अनुवादक",
    "shortDesc": "Translate video subtitle SRT files into 40 languages instantly in your browser.",
    "hiShortDesc": "ब्राउज़र में तुरंत वीडियो उपशीर्षक SRT फ़ाइलों का 40 भाषाओं में अनुवाद करें।",
    "icon": "Languages",
    "inputMode": "file",
    "accept": ".srt,text/plain",
    "keywords": [
      "video translator",
      "translate srt subtitles",
      "subtitle translation"
    ]
  },
  {
    "slug": "heic-to-jpg",
    "studio": "gif",
    "name": "HEIC to JPG Converter",
    "hiName": "HEIC से JPG कनवर्टर",
    "shortDesc": "Convert iPhone HEIC photos into standard JPG images in bulk right in your browser.",
    "hiShortDesc": "अपने ब्राउज़र में बल्क में iPhone HEIC फ़ोटो को मानक JPG छवियों में बदलें।",
    "icon": "Image",
    "inputMode": "files",
    "multiple": true,
    "accept": ".heic,.HEIC,image/heic",
    "keywords": [
      "heic to jpg",
      "iphone photo converter",
      "heic converter"
    ]
  },
  {
    "slug": "webp-to-jpg-png",
    "studio": "gif",
    "name": "WEBP to JPG / PNG Converter",
    "hiName": "WEBP से JPG / PNG कनवर्टर",
    "shortDesc": "Convert WEBP images into JPG or PNG format in bulk with zero quality loss.",
    "hiShortDesc": "शून्य गुणवत्ता हानि के साथ बल्क में WEBP छवियों को JPG या PNG में बदलें।",
    "icon": "FileImage",
    "inputMode": "files",
    "multiple": true,
    "accept": "image/webp,.webp",
    "keywords": [
      "webp to jpg",
      "webp to png",
      "image converter"
    ]
  },
  {
    "slug": "svg-to-png",
    "studio": "gif",
    "name": "SVG to PNG Converter",
    "hiName": "SVG से PNG कनवर्टर",
    "shortDesc": "Convert vector SVG files into high-res PNG images at 512px, 1024px, or 2048px with transparency.",
    "hiShortDesc": "पारदर्शिता के साथ वेक्टर SVG फ़ाइलों को उच्च-रिज़ॉल्यूशन PNG छवियों में बदलें।",
    "icon": "Sparkles",
    "inputMode": "file",
    "accept": "image/svg+xml,.svg",
    "keywords": [
      "svg to png",
      "vector converter",
      "transparent png"
    ]
  },
  {
    "slug": "mov-to-mp4",
    "studio": "gif",
    "name": "MOV to MP4 Converter",
    "hiName": "MOV से MP4 कनवर्टर",
    "shortDesc": "Convert iPhone MOV video files into widely compatible MP4 videos instantly.",
    "hiShortDesc": "iPhone MOV वीडियो फ़ाइलों को तुरंत व्यापक रूप से संगत MP4 वीडियो में बदलें।",
    "icon": "Video",
    "inputMode": "file",
    "accept": "video/quicktime,.mov",
    "keywords": [
      "mov to mp4",
      "iphone video converter",
      "mov converter"
    ]
  },
  {
    "slug": "background-changer",
    "studio": "gif",
    "name": "Background Changer",
    "hiName": "बैकग्राउंड चेंजर",
    "shortDesc": "Change removed photo background to solid colors, blur, or custom images online free.",
    "hiShortDesc": "मुफ़्त में ऑनलाइन हटाई गई फ़ोटो के बैकग्राउंड को ठोस रंगों, धुंधले या कस्टम चित्रों में बदलें।",
    "icon": "Palette",
    "inputMode": "file",
    "accept": "image/*",
    "keywords": [
      "background changer",
      "change photo background",
      "solid color bg"
    ]
  },
  {
    "slug": "photo-enhancer",
    "studio": "gif",
    "name": "Photo Enhancer / Upscaler",
    "hiName": "फोटो एन्हांसर",
    "shortDesc": "Adjust brightness, contrast, and sharpness or upscale images 2x using advanced canvas filters.",
    "hiShortDesc": "उन्नत कैनवास फ़िल्टर का उपयोग करके चमक, कंट्रास्ट और तीखापन समायोजित करें या छवि अपस्केल करें।",
    "icon": "Sliders",
    "inputMode": "file",
    "accept": "image/*",
    "keywords": [
      "photo enhancer",
      "image upscaler",
      "sharpen photo"
    ]
  },
  {
    "slug": "blur-background",
    "studio": "gif",
    "name": "Blur Background",
    "hiName": "ब्लर बैकग्राउंड",
    "shortDesc": "Detect subject and apply portrait background blur (Bokeh effect) with adjustable intensity.",
    "hiShortDesc": "विषय का पता लगाएँ और समायोज्य तीव्रता के साथ पोर्ट्रेट बैकग्राउंड ब्लर (बोकेह प्रभाव) लागू करें।",
    "icon": "EyeOff",
    "inputMode": "file",
    "accept": "image/*",
    "keywords": [
      "blur background",
      "portrait blur",
      "bokeh effect"
    ]
  },
  {
    "slug": "object-eraser",
    "studio": "gif",
    "name": "Object Eraser",
    "hiName": "ऑब्जेक्ट इ레이ज़र",
    "shortDesc": "Brush over unwanted objects or blemishes on photos to clean and fill with nearby pixels.",
    "hiShortDesc": "फ़ोटो पर अवांछित वस्तुओं या धब्बों को साफ़ करने और आस-पास के पिक्सल से भरने के लिए ब्रश करें।",
    "icon": "Eraser",
    "inputMode": "file",
    "accept": "image/*",
    "keywords": [
      "object eraser",
      "remove object from photo",
      "inpainting"
    ]
  },
  {
    "slug": "resize-video-reels",
    "studio": "gif",
    "name": "Video Resizer for Reels / Shorts / TikTok",
    "hiName": "रील्स / शॉर्ट्स वीडियो रिसाइज़र",
    "shortDesc": "Resize videos into 9:16 vertical, 1:1 square, or 16:9 widescreen with blur background options.",
    "hiShortDesc": "ब्लर बैकग्राउंड विकल्पों के साथ वीडियो को 9:16 वर्टिकल, 1:1 स्क्वायर या 16:9 में बदलें।",
    "icon": "Maximize2",
    "inputMode": "file",
    "accept": "video/*,.mp4,.webm,.mov",
    "keywords": [
      "resize video for reels",
      "shorts video resizer",
      "tiktok video format"
    ]
  },
  {
    "slug": "add-audio-to-video",
    "studio": "gif",
    "name": "Add Audio / Music to Video",
    "hiName": "वीडियो में ऑडियो / संगीत जोड़ें",
    "shortDesc": "Upload video and MP3 audio, set start time and volume slider, and export final MP4.",
    "hiShortDesc": "वीडियो और MP3 ऑडियो अपलोड करें, प्रारंभ समय और वॉल्यूम सेट करें, और MP4 निर्यात करें।",
    "icon": "Music",
    "inputMode": "file",
    "accept": "video/*,.mp4,.webm,.mov",
    "keywords": [
      "add music to video",
      "background audio mp4",
      "soundtrack video"
    ]
  },
  {
    "slug": "video-editor-timeline",
    "studio": "gif",
    "name": "Video Editor Timeline",
    "hiName": "वीडियो एडिटर टाइमलाइन",
    "shortDesc": "Cut start/end, split into parts, and join videos on a visual timeline.",
    "hiShortDesc": "विजुअल टाइमलाइन पर शुरुआत/अंत काटें, भागों में विभाजित करें और वीडियो जोड़ें।",
    "icon": "Scissors",
    "inputMode": "file",
    "accept": "video/*,.mp4,.webm,.mov",
    "keywords": [
      "video editor online",
      "trim split join video",
      "timeline editor"
    ]
  },
  {
    "slug": "meme-generator-pro",
    "studio": "gif",
    "name": "Meme Generator Pro",
    "hiName": "मीम जेनरेटर प्रो",
    "shortDesc": "Create bold Impact font top and bottom text memes from photos and videos instantly.",
    "hiShortDesc": "फ़ोटो और वीडियो से तुरंत इम्पैक्ट फ़ॉन्ट टॉप और बॉटम टेक्स्ट मीम बनाएँ।",
    "icon": "Smile",
    "inputMode": "file",
    "accept": "image/*,video/*,.jpg,.jpeg,.png,.webp,.mp4",
    "keywords": [
      "meme generator",
      "impact font meme",
      "create meme online"
    ]
  },
  {
    "slug": "add-emoji-to-video",
    "studio": "gif",
    "name": "Add Emoji / Stickers to Video",
    "hiName": "वीडियो में इमोजी / स्टिकर जोड़ें",
    "shortDesc": "Overlay emojis and stickers with custom position, size, and timeline start/end duration.",
    "hiShortDesc": "कस्टम स्थिति, आकार और टाइमस्टैम्प अवधि के साथ वीडियो पर इमोजी और स्टिकर ओवरले करें।",
    "icon": "Heart",
    "inputMode": "file",
    "accept": "video/*,.mp4,.webm,.mov",
    "keywords": [
      "add emoji to video",
      "stickers on video",
      "overlay emoji"
    ]
  },
  {
    "slug": "youtube-thumbnail-maker",
    "studio": "gif",
    "name": "YouTube Thumbnail Maker",
    "hiName": "यूट्यूब थंबनेल मेकर",
    "shortDesc": "Design high-CTR YouTube thumbnails with templates, custom titles, photos, and backgrounds.",
    "hiShortDesc": "टेम्पलेट्स, कस्टम टाइटल, फ़ोटो और बैकग्राउंड के साथ हाई-सीटीआर यूट्यूब थंबनेल डिज़ाइन करें।",
    "icon": "Image",
    "inputMode": "form",
    "keywords": [
      "youtube thumbnail maker",
      "thumbnail design",
      "youtube thumbnail creator"
    ]
  },
  {
    "slug": "poster-maker",
    "studio": "gif",
    "name": "Poster Maker",
    "hiName": "पोस्टर मेकर",
    "shortDesc": "Create eye-catching promotional posters with original templates, headings, and uploaded photos.",
    "hiShortDesc": "मूल टेम्पलेट्स, शीर्षकों और अपलोड की गई तस्वीरों के साथ आकर्षक प्रचार पोस्टर बनाएँ।",
    "icon": "FileSpreadsheet",
    "inputMode": "form",
    "keywords": [
      "poster maker",
      "design promotional posters",
      "flyer creator"
    ]
  },
  {
    "slug": "invitation-card-maker",
    "studio": "gif",
    "name": "Invitation Card Maker",
    "hiName": "निमंत्रण कार्ड मेकर",
    "shortDesc": "Design custom invitation cards for weddings, birthdays, and baby showers instantly.",
    "hiShortDesc": "शादियों, जन्मदिन और बेबी शॉवर के लिए तुरंत कस्टम आमंत्रण कार्ड डिज़ाइन करें।",
    "icon": "Sparkles",
    "inputMode": "form",
    "keywords": [
      "invitation card maker",
      "wedding invitation design",
      "birthday invite generator"
    ]
  },
  {
    "slug": "logo-maker",
    "studio": "gif",
    "name": "Logo Maker",
    "hiName": "लोगो मेकर",
    "shortDesc": "Generate professional brand logos with vector icons, custom colors, fonts, and transparent PNG.",
    "hiShortDesc": "वेक्टर आइकन, कस्टम रंग, फ़ॉन्ट और पारदर्शी PNG के साथ पेशेवर ब्रांड लोगो बनाएँ।",
    "icon": "Shield",
    "inputMode": "text",
    "keywords": [
      "logo maker",
      "brand logo generator",
      "free logo designer"
    ]
  },
  {
    "slug": "instagram-post-maker",
    "studio": "gif",
    "name": "Instagram Post / Story Maker",
    "hiName": "इंस्टाग्राम पोस्ट / स्टोरी मेकर",
    "shortDesc": "Create stunning Instagram square posts and vertical stories with original templates and photos.",
    "hiShortDesc": "मूल टेम्पलेट्स और फ़ोटो के साथ शानदार इंस्टाग्राम स्क्वायर पोस्ट और वर्टिकल स्टोरी बनाएँ।",
    "icon": "Camera",
    "inputMode": "form",
    "keywords": [
      "instagram post maker",
      "story generator",
      "social media graphics"
    ]
  },
  {
    "slug": "color-picker-palette",
    "studio": "gif",
    "name": "Color Picker + Palette",
    "hiName": "कलर पिकर + पैलेट",
    "shortDesc": "Pick colors, inspect HEX, RGB, and HSL codes, and generate 5-color matching palettes.",
    "hiShortDesc": "रंग चुनें, HEX, RGB और HSL कोड का निरीक्षण करें, और 5-रंग मिलान पैलेट जेनरेट करें।",
    "icon": "Palette",
    "inputMode": "text",
    "keywords": [
      "color picker",
      "color palette generator",
      "hex rgb hsl converter"
    ]
  },
  {
    "slug": "mp3-to-wav",
    "studio": "gif",
    "name": "MP3 to WAV Converter",
    "hiName": "MP3 से WAV कनवर्टर",
    "shortDesc": "Convert MP3 audio files into high fidelity WAV audio in your browser.",
    "hiShortDesc": "अपने ब्राउज़र में MP3 ऑडियो फ़ाइलों को उच्च निष्ठा WAV ऑडियो में बदलें।",
    "icon": "FileAudio",
    "inputMode": "file",
    "accept": ".mp3,audio/mpeg",
    "keywords": [
      "mp3 to wav",
      "audio converter"
    ]
  },
  {
    "slug": "wav-to-mp3",
    "studio": "gif",
    "name": "WAV to MP3 Converter",
    "hiName": "WAV से MP3 कनवर्टर",
    "shortDesc": "Compress and convert WAV recordings into compact MP3 audio files.",
    "hiShortDesc": "WAV रिकॉर्डिंग को कॉम्पैक्ट MP3 ऑडियो फ़ाइलों में संपीड़ित और कनवर्ट करें।",
    "icon": "FileAudio",
    "inputMode": "file",
    "accept": ".wav,audio/wav",
    "keywords": [
      "wav to mp3",
      "audio converter"
    ]
  },
  {
    "slug": "mp3-to-ogg",
    "studio": "gif",
    "name": "MP3 to OGG Converter",
    "hiName": "MP3 से OGG कनवर्टर",
    "shortDesc": "Convert MP3 audio tracks to open source OGG Vorbis format.",
    "hiShortDesc": "MP3 ऑडियो ट्रैक को ओपन सोर्स OGG वॉर्बिस फॉर्मेट में बदलें।",
    "icon": "FileAudio",
    "inputMode": "file",
    "accept": ".mp3,audio/mpeg",
    "keywords": [
      "mp3 to ogg",
      "audio format converter"
    ]
  },
  {
    "slug": "m4a-to-mp3",
    "studio": "gif",
    "name": "M4A to MP3 Converter",
    "hiName": "M4A से MP3 कनवर्टर",
    "shortDesc": "Convert Apple Voice Memo / M4A audio into universal MP3 format.",
    "hiShortDesc": "एप्पल वॉइस मेमो / M4A ऑडियो को यूनिवर्सल MP3 फॉर्मेट में बदलें।",
    "icon": "FileAudio",
    "inputMode": "file",
    "accept": ".m4a,audio/mp4",
    "keywords": [
      "m4a to mp3",
      "iphone audio converter"
    ]
  },
  {
    "slug": "png-to-jpg",
    "studio": "gif",
    "name": "PNG to JPG Converter",
    "hiName": "PNG से JPG कनवर्टर",
    "shortDesc": "Convert transparent PNG images into compressed JPG photos.",
    "hiShortDesc": "पारदर्शी PNG छवियों को संपीड़ित JPG तस्वीरों में बदलें।",
    "icon": "Image",
    "inputMode": "file",
    "accept": "image/png,.png",
    "keywords": [
      "png to jpg",
      "image converter"
    ]
  },
  {
    "slug": "jpg-to-png",
    "studio": "gif",
    "name": "JPG to PNG Converter",
    "hiName": "JPG से PNG कनवर्टर",
    "shortDesc": "Convert JPG images into lossless PNG format instantly.",
    "hiShortDesc": "तुरंत JPG छवियों को लॉसलेस PNG फॉर्मेट में बदलें।",
    "icon": "Image",
    "inputMode": "file",
    "accept": "image/jpeg,.jpg,.jpeg",
    "keywords": [
      "jpg to png",
      "image converter"
    ]
  },
  {
    "slug": "bmp-to-jpg",
    "studio": "gif",
    "name": "BMP to JPG Converter",
    "hiName": "BMP से JPG कनवर्टर",
    "shortDesc": "Convert uncompressed Windows BMP bitmaps into web-friendly JPG.",
    "hiShortDesc": "अनसंपीड़ित Windows BMP बिटमैप्स को वेब-अनुकूल JPG में बदलें।",
    "icon": "Image",
    "inputMode": "file",
    "accept": ".bmp,image/bmp",
    "keywords": [
      "bmp to jpg",
      "bitmap converter"
    ]
  },
  {
    "slug": "tiff-to-jpg",
    "studio": "gif",
    "name": "TIFF to JPG Converter",
    "hiName": "TIFF से JPG कनवर्टर",
    "shortDesc": "Convert high-res TIFF scans into viewable JPG images.",
    "hiShortDesc": "उच्च-रिज़ॉल्यूशन TIFF स्कैन को देखने योग्य JPG छवियों में बदलें।",
    "icon": "Image",
    "inputMode": "file",
    "accept": ".tiff,.tif,image/tiff",
    "keywords": [
      "tiff to jpg",
      "scan converter"
    ]
  },
  {
    "slug": "mp4-to-avi",
    "studio": "gif",
    "name": "MP4 to AVI Converter",
    "hiName": "MP4 से AVI कनवर्टर",
    "shortDesc": "Convert MP4 video files into AVI container format.",
    "hiShortDesc": "MP4 वीडियो फ़ाइलों को AVI कंटेनर फॉर्मेट में बदलें।",
    "icon": "Video",
    "inputMode": "file",
    "accept": "video/mp4,.mp4",
    "keywords": [
      "mp4 to avi",
      "video converter"
    ]
  },
  {
    "slug": "avi-to-mp4",
    "studio": "gif",
    "name": "AVI to MP4 Converter",
    "hiName": "AVI से MP4 कनवर्टर",
    "shortDesc": "Convert legacy AVI videos into universal MP4.",
    "hiShortDesc": "पुराने AVI वीडियो को यूनिवर्सल MP4 में बदलें।",
    "icon": "Video",
    "inputMode": "file",
    "accept": "video/x-msvideo,.avi",
    "keywords": [
      "avi to mp4",
      "video converter"
    ]
  },
  {
    "slug": "mkv-to-mp4",
    "studio": "gif",
    "name": "MKV to MP4 Converter",
    "hiName": "MKV से MP4 कनवर्टर",
    "shortDesc": "Convert Matroska MKV video into playable MP4 files.",
    "hiShortDesc": "मैट्रोस्का MKV वीडियो को चलाने योग्य MP4 फ़ाइलों में बदलें।",
    "icon": "Video",
    "inputMode": "file",
    "accept": "video/x-matroska,.mkv",
    "keywords": [
      "mkv to mp4",
      "video converter"
    ]
  },
  {
    "slug": "webm-to-mp4",
    "studio": "gif",
    "name": "WEBM to MP4 Converter",
    "hiName": "WEBM से MP4 कनवर्टर",
    "shortDesc": "Convert browser recorded WEBM videos into standard MP4.",
    "hiShortDesc": "ब्राउज़र रिकॉर्ड किए गए WEBM वीडियो को मानक MP4 में बदलें।",
    "icon": "Video",
    "inputMode": "file",
    "accept": "video/webm,.webm",
    "keywords": [
      "webm to mp4",
      "video converter"
    ]
  },
  {
    "slug": "gif-to-mp4-pro",
    "studio": "gif",
    "name": "GIF to MP4 Pro",
    "hiName": "GIF से MP4 प्रो",
    "shortDesc": "Convert animated GIF files into MP4 video format instantly.",
    "hiShortDesc": "एनिमेटेड GIF फ़ाइलों को तुरंत MP4 वीडियो फॉर्मेट में बदलें।",
    "icon": "Video",
    "inputMode": "file",
    "accept": ".gif,image/gif",
    "keywords": [
      "gif to mp4 pro",
      "animated gif converter"
    ]
  },
  {
    "slug": "mp4-to-gif-pro",
    "studio": "gif",
    "name": "MP4 to GIF Pro",
    "hiName": "MP4 से GIF प्रो",
    "shortDesc": "Convert MP4 video clips into looping animated GIFs.",
    "hiShortDesc": "MP4 वीडियो क्लिप को लूपिंग एनिमेटेड GIF में बदलें।",
    "icon": "Image",
    "inputMode": "file",
    "accept": "video/mp4,.mp4",
    "keywords": [
      "mp4 to gif pro",
      "video to gif converter"
    ]
  },
  {
    "slug": "jpg-to-webp",
    "studio": "gif",
    "name": "JPG to WEBP Converter",
    "hiName": "JPG से WEBP कनवर्टर",
    "shortDesc": "Convert JPG images into modern high-compression WEBP format.",
    "hiShortDesc": "JPG छवियों को आधुनिक उच्च-संपीड़न WEBP फॉर्मेट में बदलें।",
    "icon": "FileImage",
    "inputMode": "file",
    "accept": "image/jpeg,.jpg,.jpeg",
    "keywords": [
      "jpg to webp",
      "image format converter"
    ]
  }
];
