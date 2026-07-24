import React from 'react';
import { Tooltip as TooltipPrimitive } from '@base-ui/react/tooltip';

const Button = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>((props, ref) => <button ref={ref} {...props} />);

const Test = () => (
  <TooltipPrimitive.Trigger render={<Button className='btn' />}>
    <span>Icon</span>
  </TooltipPrimitive.Trigger>
);
