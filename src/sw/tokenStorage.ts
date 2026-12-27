const DB_NAME = "auth",
  STORE_NAME = "tokens",
  REFRESH_KEY = "refresh";

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);

    request.addEventListener("upgradeneeded", () => {
      request.result.createObjectStore(STORE_NAME);
    });
    request.addEventListener("success", () => {
      resolve(request.result);
    });
    request.addEventListener("error", () => {
      reject(
        new Error("Ouverture d'IndexedDB impossible", { cause: request.error }),
      );
    });
  });
}
async function runTransaction(
  mode: IDBTransactionMode,
  operation: (store: IDBObjectStore) => IDBRequest,
): Promise<unknown> {
  const database = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, mode),
      request = operation(transaction.objectStore(STORE_NAME));

    transaction.addEventListener("complete", () => {
      database.close();
      resolve(request.result);
    });
    transaction.addEventListener("abort", () => {
      database.close();
      reject(
        new Error("Transaction IndexedDB annulée", {
          cause: transaction.error,
        }),
      );
    });
  });
}

export async function saveRefreshToken(token: string): Promise<void> {
  await runTransaction("readwrite", (store) => store.put(token, REFRESH_KEY));
}

export async function readRefreshToken(): Promise<string | null> {
  const token = await runTransaction("readonly", (store) =>
    store.get(REFRESH_KEY),
  );

  return typeof token === "string" ? token : null;
}

export async function deleteRefreshToken(): Promise<void> {
  await runTransaction("readwrite", (store) => store.delete(REFRESH_KEY));
}
