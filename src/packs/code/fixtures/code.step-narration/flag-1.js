async function login(user) {
  // Step 1: fetch the token
  const t = await fetchToken(user);
  // Step 2: store it
  store(t);
}
