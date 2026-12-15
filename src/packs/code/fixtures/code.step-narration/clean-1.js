async function login(user) {
  // Step 1 of the OAuth flow is in auth.ts
  const t = await exchange(user);
  store(t);
}
