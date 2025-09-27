// The user-provided proxy endpoint.
const API_URL = "https://hiapi.online/v1/chat/completions";
// The user-provided API key format.
const API_KEY = "sk-pG8TrHb16ahErzLpGk6hFHfS4UE9GFZds4Zx0naHB9hzFavX";

const PROMPT = `Change the clothing of the person in Image 1 to the outfit from Image 2, while preserving the original facial features and ensuring highly accurate facial details. Make the body posture and movements look natural and well-coordinated, with ultra-high detail fidelity.`;

// Helper function to convert base64 to data URL
const toDataURL = (imageData) => `data:${imageData.mimeType};base64,${imageData.data}`;

export const generateTryOnImage = async (
  personImage,
  clothingImage
) => {
  const headers = {
    "Content-Type": "application/json",
    "Authorization": `Bearer ${API_KEY}`,
  };

  const body = JSON.stringify({
    model: "gemini-2.5-flash-image-preview",
    stream: false, // We are not streaming the response in the UI
    messages: [
      {
        role: "user",
        content: [
          {
            type: "text",
            text: PROMPT,
          },
          {
            type: "image_url",
            image_url: {
              url: toDataURL(personImage),
            },
          },
          {
            type: "image_url",
            image_url: {
              url: toDataURL(clothingImage),
            },
          },
        ],
      },
    ],
  });

  try {
    const response = await fetch(API_URL, {
      method: "POST",
      headers: headers,
      body: body,
    });

    if (!response.ok) {
      const errorBody = await response.json().catch(() => ({ error: { message: response.statusText } }));
      throw new Error(`API request failed: ${response.status} ${errorBody.error?.message || 'Unknown error'}`);
    }

    const result = await response.json();

    // Assumption: The proxy returns an OpenAI-like response where the image data
    // is in the first choice's message content array.
    const imageContent = result.choices?.[0]?.message?.content?.[0];
    
    if (imageContent?.type === 'image_url' && imageContent.image_url?.url) {
      const dataUrl = imageContent.image_url.url;
      // Extract just the base64 data from the data URL string.
      const base64Data = dataUrl.split(',')[1];
      if (base64Data) {
        return base64Data;
      }
    }
    
    const textResponse = result.choices?.[0]?.message?.content;
    console.error("No image data found in API response. Full response:", result);
    throw new Error(`AI service did not return an image. Response: ${typeof textResponse === 'string' ? textResponse : JSON.stringify(textResponse)}`);

  } catch (error) {
    console.error("Error calling proxy API:", error);
    if (error instanceof Error) {
        throw new Error(`Failed to generate image from AI service: ${error.message}`);
    }
    throw new Error("Failed to generate image from AI service due to an unknown error.");
  }
};
