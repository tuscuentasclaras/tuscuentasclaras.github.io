/* Paquete mínimo de Firebase que usa la app. Se genera con: npx esbuild fuente.js --bundle --minify --format=iife --outfile=nube/firebase.js */
import{initializeApp}from'firebase/app';
import{initializeAuth,indexedDBLocalPersistence,browserLocalPersistence,browserPopupRedirectResolver,GoogleAuthProvider,signInWithPopup,signInWithCredential,reauthenticateWithPopup,onAuthStateChanged,signOut,deleteUser,connectAuthEmulator}from'firebase/auth';
import{initializeFirestore,persistentLocalCache,persistentMultipleTabManager,collection,doc,onSnapshot,setDoc,deleteDoc,getDocs,writeBatch,waitForPendingWrites,terminate,clearIndexedDbPersistence,connectFirestoreEmulator}from'firebase/firestore';
window.abreFirebase=cfg=>{
  const{emu,...c}=cfg,app=initializeApp(c),auth=initializeAuth(app,{persistence:[indexedDBLocalPersistence,browserLocalPersistence],popupRedirectResolver:browserPopupRedirectResolver}),db=initializeFirestore(app,{localCache:persistentLocalCache({tabManager:persistentMultipleTabManager()}),ignoreUndefinedProperties:true});
  auth.languageCode='es';
  if(emu){connectAuthEmulator(auth,'http://127.0.0.1:9099',{disableWarnings:true});connectFirestoreEmulator(db,'127.0.0.1',8080)}
  const g=()=>{const p=new GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});return p};
  return{db,auth,collection,doc,onSnapshot,setDoc,deleteDoc,getDocs,writeBatch:()=>writeBatch(db),listo:()=>waitForPendingWrites(db),
    alCambiar:f=>onAuthStateChanged(auth,f),entra:()=>emu?signInWithCredential(auth,GoogleAuthProvider.credential(JSON.stringify({sub:emu,email:emu+'@prueba.test',email_verified:true}))):signInWithPopup(auth,g()),
    confirma:()=>emu?null:reauthenticateWithPopup(auth.currentUser,g()),borraCuenta:()=>deleteUser(auth.currentUser),
    sale:async()=>{await signOut(auth);await terminate(db);await clearIndexedDbPersistence(db).catch(()=>{})}};
};
