import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { OrdersProvider } from '@/lib/ordersStore';
import { generateOrders } from '@/lib/data';
import OrdersManager from './OrdersManager';

const seed = generateOrders(25);
const renderPage = () =>
  render(
    <OrdersProvider initialOrders={seed}>
      <OrdersManager />
    </OrdersProvider>,
  );

describe('Orders page', () => {
  it('shows 10 rows per page and moves between pages', async () => {
    const user = userEvent.setup();
    renderPage();
    expect(screen.getAllByRole('row')).toHaveLength(11); // header + 10
    expect(screen.getByText('Page 1 of 3')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText('Page 2 of 3')).toBeInTheDocument();
  });

  it('validates the new order form, then adds the order', async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(screen.getByRole('button', { name: '+ New order' }));
    const dialog = screen.getByRole('dialog');

    await user.click(within(dialog).getByRole('button', { name: 'Save order' }));
    expect(await within(dialog).findByText('Enter the customer name')).toBeInTheDocument();

    await user.type(within(dialog).getByLabelText(/^Customer/), 'Neha Rao');
    await user.type(within(dialog).getByLabelText(/^Unit price/), '1200');
    await user.click(within(dialog).getByRole('button', { name: 'Save order' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await user.type(screen.getByLabelText('Search orders'), 'neha');
    expect(screen.getByText('Neha Rao')).toBeInTheDocument();
    expect(screen.getByText('1 orders')).toBeInTheDocument();
    expect(localStorage.getItem('salespulse:orders')).toContain('Neha Rao');
  });

  it('sorts by value when the header is clicked', async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(screen.getByRole('button', { name: /value/i }));
    expect(screen.getByRole('columnheader', { name: /value/i })).toHaveAttribute('aria-sort', 'descending');
  });
});
