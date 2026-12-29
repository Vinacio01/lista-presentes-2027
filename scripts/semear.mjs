/** Insere cada item, ou atualiza se a ordem ja existir. Nunca mexe em reservas. */
export async function semear(db, itens) {
  for (const item of itens) {
    const { data, error } = await db
      .from('itens').update(item).eq('ordem', item.ordem).select('id');
    if (error) throw error;
    if (data.length > 0) continue;
    const { error: erroInsert } = await db.from('itens').insert(item);
    if (erroInsert) throw erroInsert;
  }
}
