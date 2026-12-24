import { cleanup, render } from '@testing-library/react';
import { afterEach } from 'vitest';

afterEach(() => cleanup());

export { render, screen, fireEvent } from '@testing-library/react';
