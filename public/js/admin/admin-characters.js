/**
 * Admin character registry — add entries here to register GLB models.
 *
 * Example entry (do not leave sample models unless assets exist):
 * {
 *   id: 'admin_knight',
 *   name: 'Knight',
 *   description: 'Admin showcase knight',
 *   modelUrl: 'assets/characters/admin/knight.glb',
 *   scale: 1.0,
 *   yOffset: 0
 * }
 *
 * Place .glb / .gltf files under: public/assets/characters/admin/
 */

/** @type {Array<{id:string,name:string,description?:string,modelUrl:string,scale?:number,yOffset?:number}>} */
export const ADMIN_CHARACTERS = [
  { id: 'reaper', name: 'Penuai Ungu', description: 'Karakter premium bersabit' },
  { id: 'basic', name: 'Karakter basic', description: 'Kembali ke karaktermu' }
];

export function getAdminCharacter(id) {
  return ADMIN_CHARACTERS.find((c) => c.id === id) || null;
}

export function listAdminCharacters() {
  return ADMIN_CHARACTERS.slice();
}
