"use client";

import { signIn, signOut, useSession } from "next-auth/react";
import { useState, useEffect } from "react";

interface Email {
  id: string;
  subject: string;
  from: string;
  date: string;
  snippet: string;
  body: string;
  category?: string;
}

export default function Home() {
  const { data: session } = useSession();
  const [openAiKey, setOpenAiKey] = useState("");
  const [isKeySet, setIsKeySet] = useState(false);
  const [emails, setEmails] = useState<Email[]>([]);
  const [loading, setLoading] = useState(false);
  const [classifying, setClassifying] = useState(false);

  useEffect(() => {
    const savedKey = localStorage.getItem("openai_key");
    if (savedKey) {
      setOpenAiKey(savedKey);
      setIsKeySet(true);
    }

    const savedEmails = localStorage.getItem("emails");
    if (savedEmails) {
      setEmails(JSON.parse(savedEmails));
    }
  }, []);

  const handleSaveKey = () => {
    if (openAiKey.trim()) {
      localStorage.setItem("openai_key", openAiKey);
      setIsKeySet(true);
      alert("OpenAI API Key saved successfully!");
    } else {
      alert("Please enter a valid API key");
    }
  };

  const handleClearKey = () => {
    localStorage.removeItem("openai_key");
    setOpenAiKey("");
    setIsKeySet(false);
  };

  const fetchEmails = async () => {
    setLoading(true);
    try {
      const accessToken = (session as any)?.accessToken;
      
      if (!accessToken) {
        alert("Session expired. Please log in again.");
        signOut();
        return;
      }

      const response = await fetch("/api/fetch-emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ count: 15, accessToken }),
      });

      if (!response.ok) {
        throw new Error("Failed to fetch emails");
      }

      const data = await response.json();
      setEmails(data.emails);
      localStorage.setItem("emails", JSON.stringify(data.emails));
      alert(`Successfully fetched ${data.emails.length} emails!`);
    } catch (error) {
      console.error("Error fetching emails:", error);
      alert("Failed to fetch emails. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const classifyEmails = async () => {
    if (!openAiKey) {
      alert("Please set your OpenAI API key first");
      return;
    }

    setClassifying(true);
    try {
      const response = await fetch("/api/classify-emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ emails, apiKey: openAiKey }),
      });

      if (!response.ok) {
        throw new Error("Failed to classify emails");
      }

      const data = await response.json();
      setEmails(data.classifiedEmails);
      localStorage.setItem("emails", JSON.stringify(data.classifiedEmails));
      alert("Emails classified successfully!");
    } catch (error) {
      console.error("Error classifying emails:", error);
      alert("Failed to classify emails. Please check your API key and try again.");
    } finally {
      setClassifying(false);
    }
  };

  const getCategoryColor = (category?: string) => {
    switch (category) {
      case "Important":
        return "bg-red-100 text-red-800";
      case "Promotions":
        return "bg-yellow-100 text-yellow-800";
      case "Social":
        return "bg-blue-100 text-blue-800";
      case "Marketing":
        return "bg-purple-100 text-purple-800";
      case "Spam":
        return "bg-gray-100 text-gray-800";
      case "General":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-600";
    }
  };

  const groupedEmails = emails.reduce((acc, email) => {
    const category = email.category || "Unclassified";
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(email);
    return acc;
  }, {} as Record<string, Email[]>);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold text-center text-indigo-900 mb-8">
          ✉️ Magic Email Classifier
        </h1>

        {!session ? (
          <div className="bg-white rounded-lg shadow-lg p-8 text-center">
            <h2 className="text-2xl font-semibold mb-4 text-gray-800">
              Welcome! Please sign in to continue
            </h2>
            <p className="text-gray-600 mb-6">
              Sign in with your Google account to access your Gmail and classify your emails
            </p>
            <button
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-8 py-3 rounded-lg transition duration-200 shadow-md"
              onClick={() => signIn("google")}
            >
              🔐 Login with Google
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-semibold text-gray-800">
                    Welcome, {session.user?.name}!
                  </h2>
                  <p className="text-gray-600">{session.user?.email}</p>
                </div>
                <button
                  className="bg-red-500 hover:bg-red-600 text-white px-6 py-2 rounded-lg transition duration-200"
                  onClick={() => signOut()}
                >
                  Logout
                </button>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-lg p-6">
              <h3 className="text-xl font-semibold mb-4 text-gray-800">
                🔑 OpenAI API Key
              </h3>
              
              {isKeySet ? (
                <div className="space-y-4">
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <p className="text-green-800 font-medium">
                      ✅ API Key is set and saved
                    </p>
                    <p className="text-green-600 text-sm mt-1">
                      Key: {openAiKey.substring(0, 10)}...{openAiKey.substring(openAiKey.length - 4)}
                    </p>
                  </div>
                  <button
                    onClick={handleClearKey}
                    className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-lg transition duration-200"
                  >
                    Clear Key
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <p className="text-gray-600 text-sm">
                    Enter your OpenAI API key to enable email classification.
                  </p>
                  <input
                    type="password"
                    value={openAiKey}
                    onChange={(e) => setOpenAiKey(e.target.value)}
                    placeholder="sk-..."
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    onClick={handleSaveKey}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition duration-200"
                  >
                    Save API Key
                  </button>
                </div>
              )}
            </div>

            {isKeySet && (
              <div className="bg-white rounded-lg shadow-lg p-6">
                <h3 className="text-xl font-semibold mb-4 text-gray-800">
                  📬 Email Actions
                </h3>
                <div className="flex gap-4">
                  <button
                    onClick={fetchEmails}
                    disabled={loading}
                    className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-semibold px-8 py-3 rounded-lg transition duration-200 shadow-md flex-1"
                  >
                    {loading ? "Fetching..." : "Fetch Last 15 Emails"}
                  </button>
                  {emails.length > 0 && (
                    <button
                      onClick={classifyEmails}
                      disabled={classifying}
                      className="bg-purple-600 hover:bg-purple-700 disabled:bg-gray-400 text-white font-semibold px-8 py-3 rounded-lg transition duration-200 shadow-md flex-1"
                    >
                      {classifying ? "Classifying..." : "Classify with AI"}
                    </button>
                  )}
                </div>
              </div>
            )}

            {emails.length > 0 && (
              <div className="space-y-6">
                <h3 className="text-2xl font-bold text-gray-800">
                  📧 Your Emails ({emails.length})
                </h3>
                
                {Object.entries(groupedEmails).map(([category, categoryEmails]) => (
                  <div key={category} className="bg-white rounded-lg shadow-lg p-6">
                    <h4 className="text-xl font-semibold mb-4 text-gray-800">
                      {category} ({categoryEmails.length})
                    </h4>
                    <div className="space-y-4">
                      {categoryEmails.map((email) => (
                        <div
                          key={email.id}
                          className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition"
                        >
                          <div className="flex justify-between items-start mb-2">
                            <h5 className="font-semibold text-gray-900 flex-1">
                              {email.subject}
                            </h5>
                            {email.category && (
                              <span
                                className={`px-3 py-1 rounded-full text-xs font-medium ${getCategoryColor(
                                  email.category
                                )}`}
                              >
                                {email.category}
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-gray-600 mb-2">
                            From: {email.from}
                          </p>
                          <p className="text-sm text-gray-500 mb-2">
                            {new Date(email.date).toLocaleString()}
                          </p>
                          <p className="text-gray-700 text-sm">{email.snippet}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}