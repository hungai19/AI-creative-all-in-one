export class GenerationService {
    private static API_URL = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000").replace(/\/+$/, '');

    static async generateScript(prompt: string) {
        const response = await fetch(`${this.API_URL}/generation/script`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ prompt }),
        });

        if (!response.ok) {
            throw new Error("Failed to generate script");
        }

        return response.json();
    }
}
