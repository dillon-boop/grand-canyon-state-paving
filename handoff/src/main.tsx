import { createRoot } from 'react-dom/client';
import { Route, Switch } from 'wouter';
import { TooltipProvider } from '../../client/src/components/ui/tooltip';
import { ThemeProvider } from '../../client/src/contexts/ThemeContext';
import Home from '../../client/src/pages/Home';
import Chipseal from '../../client/src/pages/Chipseal';
import NotFound from '../../client/src/pages/NotFound';
import './styles.css';
import '../assets/fonts/fonts.css';

createRoot(document.getElementById('root')!).render(
  <ThemeProvider defaultTheme="light">
    <TooltipProvider>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/chipseal" component={Chipseal} />
        <Route path="/chipseal/" component={Chipseal} />
        <Route component={NotFound} />
      </Switch>
    </TooltipProvider>
  </ThemeProvider>
);
