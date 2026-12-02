import axios from "axios";

// axios.defaults.baseURL = "https://98e5-46-133-88-205.ngrok-free.app";
axios.defaults.baseURL = "https://santa.helloworld.best";

// ngrok інакше віддає HTML-сторінку з попередженням замість відповіді API
axios.defaults.headers.common["ngrok-skip-browser-warning"] = "true";


export interface loginAnswerI {
  id: number;
  name: string;
  quote: string | null;
  // тимчасове (12 год) підписане посилання Supabase Storage на голосову цитату
  voiceUrl: string | null;
  userImg: string;
  // зворот картки; null = картка одностороння
  userImgBack: string | null;
  recipient: recipientI | null;
  token: string;
}

export interface recipientI {
  id: number;
  name: string;
  quote: string | null;
  voiceUrl: string | null;
  userImg: string;
  userImgBack: string | null;
}

const setToken = (token: string) => {
  axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
};
const removeToken = () => {
  delete axios.defaults.headers.common["Authorization"];
};

const login = async (
  login: string,
  password: string
): Promise<loginAnswerI> => {
  const res = await axios.post("auth/login", { login, password });
  return res.data;
};

const refresh = async (token: string): Promise<loginAnswerI> => {
  setToken(token);
  try {
    const res = await axios.get("auth/refresh");
    if (!res.data) {
      removeToken();
      throw new Error("Refresh token failed: No data received.");
    }
    return res.data;
  } catch (error) {
    removeToken();
    throw error;
  }
};

export default { login, refresh, setToken, removeToken };
