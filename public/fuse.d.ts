declare class Fuse<T> {
  constructor(list: T[], options?: Fuse.IFuseOptions<T>);
  search(pattern: string): Fuse.FuseResult<T>[];
}

declare namespace Fuse {
  interface IFuseOptions<T> {
    keys?: Array<{ name: string; weight?: number }>;
    threshold?: number;
    includeMatches?: boolean;
    includeScore?: boolean;
    minMatchCharLength?: number;
    ignoreLocation?: boolean;
  }

  interface FuseResult<T> {
    item: T;
    score?: number;
    refIndex?: number;
  }
}
