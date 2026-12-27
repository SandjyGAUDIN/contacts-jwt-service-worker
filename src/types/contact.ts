export interface Contact {
  id?: string;
  user: {
    login: string;
    firstname?: string;
    lastname?: string;
  };
  types?: string[];
}
