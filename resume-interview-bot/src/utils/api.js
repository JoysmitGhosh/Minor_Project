export const apiRequest = async (url, options = {}) => {
  const token = sessionStorage.getItem("access");

  return fetch(url, {
    ...options,
    headers: {
      ...options.headers,
      "Content-Type": "application/json",
      Authorization: token ? `Bearer ${token}` : "",
    },
  });
};