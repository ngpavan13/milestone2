// Every browser gets its own pantry, identified by a random id kept in localStorage.
export function getClientId(request) {
  const id = request.headers.get("x-client-id") || "";
  return /^[a-zA-Z0-9-]{8,64}$/.test(id) ? id : null;
}
