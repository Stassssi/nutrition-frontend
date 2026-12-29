const base = (import.meta.env?.VITE_API_BASE || '').replace(/\/+$/, '');
async function request(path, body, method = body === undefined ? 'GET' : 'POST') {
  let res;
  try {
    res = await fetch(`${base}/api${path}`, {
      method, signal: AbortSignal.timeout(15000),
      ...(body === undefined ? {} : {headers:{'Content-Type':'application/json'}, body:JSON.stringify(body)}),
    });
  } catch { throw new Error('Нет связи с API. Проверьте, что сервер запущен.'); }
  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const detail = typeof data?.detail === 'string' && res.status < 500 ? `: ${data.detail}` : '';
    throw new Error(`Ошибка API (${res.status})${detail}`);
  }
  if (data === null) throw new Error('API вернул неожиданный ответ.');
  return data;
}
export const api = {
  user: id => request(`/users/${encodeURIComponent(id)}`),
  register: data => request('/users',data),
  products: () => request('/products'),
  analysis: id => request(`/users/${encodeURIComponent(id)}/analysis`, undefined, 'POST'),
};
export const itemCalories = (calories, grams) => Number(calories) * Number(grams) / 100;
export const totalCalories = entries => entries.reduce((sum,e)=>sum+itemCalories(e.product.calories_per_100g,e.quantity_g),0);
export const planPayload = (user_id,date,entries) => ({user_id,...(date ? {date} : {}),meals:entries.map(({product,quantity_g,meal_number})=>({product_id:product.product_id,quantity_g,meal_number}))});
