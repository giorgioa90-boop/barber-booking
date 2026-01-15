export async function handler(event) {
  return {
    statusCode: 200,
    body: JSON.stringify({
      success: true,
      message: "Function book OK"
    })
  };
}
